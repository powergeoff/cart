import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItemButton,
  ListItemText,
  CircularProgress,
  Box,
  BottomNavigation,
  BottomNavigationAction,
  Chip,
  TextField,
  InputAdornment,
  IconButton,
  Button,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import AddIcon from '@mui/icons-material/Add'
import ShareIcon from '@mui/icons-material/Share'
import HomeIcon from '@mui/icons-material/Home'
import ListIcon from '@mui/icons-material/List'
import { encodeShareUrl, decodeShareParam } from '../lib/shareCodec'
import { groupItemsByArea } from '../lib/catalogUtils'
import { useShoppingList } from '../store/shoppingList'
import { fetchStoreAreas, fetchGroceryItems } from '../services/catalogService'
import type { StoreArea, GroceryItem } from '../types'

export default function Home() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { selectedIds, oneTimeItems, addOneTimeItem, importList, clearList } = useShoppingList()

  const [areas, setAreas] = useState<StoreArea[]>([])
  const [allItems, setAllItems] = useState<GroceryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [quickAdd, setQuickAdd] = useState('')
  const [snackbar, setSnackbar] = useState('')
  const [importPayload, setImportPayload] = useState<{ ids: string[]; oneTime: string[] } | null>(null)

  // Struck-through state lives here — not persisted, resets each shopping trip
  const [struckIds, setStruckIds] = useState<Set<string>>(new Set())
  const [struckOneTime, setStruckOneTime] = useState<Set<string>>(new Set())
  const [collapsedAreas, setCollapsedAreas] = useState<Set<string>>(new Set())

  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const param = searchParams.get('list')
    if (param) {
      const payload = decodeShareParam(param)
      if (payload && (payload.ids.length > 0 || payload.oneTime.length > 0)) {
        setImportPayload(payload)
      }
      setSearchParams({}, { replace: true })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    Promise.all([fetchStoreAreas(), fetchGroceryItems()]).then(([a, i]) => {
      setAreas(a.sort((x, y) => x.sortOrder - y.sortOrder))
      setAllItems(i)
      setLoading(false)
    })
  }, [])

  const selectedItems = allItems.filter((i) => selectedIds.includes(i.id))

  const sections = groupItemsByArea(selectedItems, areas)

  const handleToggleItem = (id: string, areaId: string, areaItemIds: string[]) => {
    setStruckIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)

      const allDone = areaItemIds.every((i) => next.has(i))
      if (allDone) {
        setCollapsedAreas((c) => new Set([...c, areaId]))
      } else {
        setCollapsedAreas((c) => {
          const n = new Set(c)
          n.delete(areaId)
          return n
        })
      }

      return next
    })
  }

  const handleToggleOneTime = (name: string) => {
    setStruckOneTime((prev) => {
      const next = new Set(prev)
      next.has(name) ? next.delete(name) : next.add(name)
      return next
    })
  }

  const handleToggleArea = (areaId: string) => {
    setCollapsedAreas((prev) => {
      const next = new Set(prev)
      next.has(areaId) ? next.delete(areaId) : next.add(areaId)
      return next
    })
  }

  const handleQuickAdd = () => {
    if (!quickAdd.trim()) return
    addOneTimeItem(quickAdd)
    setQuickAdd('')
    inputRef.current?.focus()
  }

  const handleShare = async () => {
    const url = encodeShareUrl(selectedIds, oneTimeItems)
    if (navigator.share) {
      await navigator.share({ title: 'Cart', url })
    } else {
      await navigator.clipboard.writeText(url)
      setSnackbar('Link copied!')
    }
  }

  const handleClearList = () => {
    clearList()
    setStruckIds(new Set())
    setStruckOneTime(new Set())
    setCollapsedAreas(new Set())
  }

  const isEmpty = sections.length === 0 && oneTimeItems.length === 0

  return (
    <Box sx={{ pb: 8 }}>
      <AppBar position="sticky">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Cart
          </Typography>
          {!isEmpty && (
            <>
              <IconButton color="inherit" onClick={handleShare} size="large">
                <ShareIcon />
              </IconButton>
              <Button color="inherit" size="small" onClick={handleClearList}>
                Clear
              </Button>
            </>
          )}
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 2 }}>
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
            <CircularProgress />
          </Box>
        )}

        {!loading && isEmpty && (
          <Box sx={{ textAlign: 'center', mt: 8 }}>
            <Typography color="text.secondary">Your list is empty.</Typography>
            <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
              Go to All Items to add something.
            </Typography>
          </Box>
        )}

        {!loading && !isEmpty && (
          <>
            {sections.map(({ area, items }) => {
              const remaining = items.filter((i) => !struckIds.has(i.id)).length
              const expanded = !collapsedAreas.has(area.id)
              return (
                <Accordion
                  key={area.id}
                  expanded={expanded}
                  onChange={() => handleToggleArea(area.id)}
                  disableGutters
                  sx={{ mb: 1 }}
                >
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography sx={{ flexGrow: 1 }}>{area.name}</Typography>
                    {remaining > 0 && (
                      <Chip
                        label={remaining}
                        size="small"
                        color="primary"
                        sx={{ mr: 1 }}
                      />
                    )}
                  </AccordionSummary>
                  <AccordionDetails sx={{ p: 0 }}>
                    <List disablePadding>
                      {items.map((item) => {
                        const struck = struckIds.has(item.id)
                        return (
                          <ListItemButton
                            key={item.id}
                            onClick={() =>
                              handleToggleItem(item.id, area.id, items.map((i) => i.id))
                            }
                          >
                            <ListItemText
                              primary={item.name}
                              slotProps={{
                                primary: {
                                  sx: struck
                                    ? { textDecoration: 'line-through', color: 'text.disabled' }
                                    : undefined,
                                },
                              }}
                            />
                          </ListItemButton>
                        )
                      })}
                    </List>
                  </AccordionDetails>
                </Accordion>
              )
            })}

            {oneTimeItems.length > 0 && (
              <Accordion
                expanded={!collapsedAreas.has('__other__')}
                onChange={() => handleToggleArea('__other__')}
                disableGutters
                sx={{ mb: 1 }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography sx={{ flexGrow: 1 }}>Other</Typography>
                  {oneTimeItems.filter((n) => !struckOneTime.has(n)).length > 0 && (
                    <Chip
                      label={oneTimeItems.filter((n) => !struckOneTime.has(n)).length}
                      size="small"
                      color="primary"
                      sx={{ mr: 1 }}
                    />
                  )}
                </AccordionSummary>
                <AccordionDetails sx={{ p: 0 }}>
                  <List disablePadding>
                    {oneTimeItems.map((name) => {
                      const struck = struckOneTime.has(name)
                      return (
                        <ListItemButton key={name} onClick={() => handleToggleOneTime(name)}>
                          <ListItemText
                            primary={name}
                            slotProps={{
                              primary: {
                                sx: struck
                                  ? { textDecoration: 'line-through', color: 'text.disabled' }
                                  : undefined,
                              },
                            }}
                          />
                        </ListItemButton>
                      )
                    })}
                  </List>
                </AccordionDetails>
              </Accordion>
            )}
          </>
        )}

        {!loading && (
          <Box sx={{ mt: 2, mb: 1 }}>
            <TextField
              inputRef={inputRef}
              fullWidth
              size="small"
              placeholder="Add an item…"
              value={quickAdd}
              onChange={(e) => setQuickAdd(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleQuickAdd()}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        edge="end"
                        onClick={handleQuickAdd}
                        disabled={!quickAdd.trim()}
                      >
                        <AddIcon />
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>
        )}
      </Container>

      <BottomNavigation
        value={0}
        sx={{ position: 'fixed', bottom: 0, left: 0, right: 0 }}
      >
        <BottomNavigationAction label="List" icon={<HomeIcon />} />
        <BottomNavigationAction
          label="All Items"
          icon={<ListIcon />}
          onClick={() => navigate('/items')}
        />
      </BottomNavigation>

      <Dialog open={!!importPayload} onClose={() => setImportPayload(null)}>
        <DialogTitle>Import shared list?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {importPayload && (
              <>
                {importPayload.ids.length + importPayload.oneTime.length} item
                {importPayload.ids.length + importPayload.oneTime.length !== 1 ? 's' : ''} will
                be added to your current list.
              </>
            )}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setImportPayload(null)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              if (importPayload) {
                importList(importPayload.ids, importPayload.oneTime)
              }
              setImportPayload(null)
            }}
          >
            Import
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={!!snackbar}
        autoHideDuration={2500}
        onClose={() => setSnackbar('')}
        message={snackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  )
}
