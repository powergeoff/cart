import { useEffect, useState } from 'react'
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  CircularProgress,
  Divider,
} from '@mui/material'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import AddIcon from '@mui/icons-material/Add'
import LogoutIcon from '@mui/icons-material/Logout'
import { useAuth } from '../contexts/AuthContext'
import { signOut } from '../services/authService'
import { fetchStoreAreas, fetchGroceryItems } from '../services/catalogService'
import {
  addGroceryItem,
  updateGroceryItem,
  deleteGroceryItem,
  addStoreArea,
  updateStoreArea,
  deleteStoreArea,
  reorderStoreAreas,
} from '../services/catalogAdmin'
import type { StoreArea, GroceryItem } from '../types'

interface ItemDialogState {
  open: boolean
  item?: GroceryItem
  name: string
  categoryId: string
}

interface AreaDialogState {
  open: boolean
  area?: StoreArea
  name: string
}

export default function Admin() {
  const { user } = useAuth()
  const [tab, setTab] = useState(0)
  const [areas, setAreas] = useState<StoreArea[]>([])
  const [items, setItems] = useState<GroceryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [itemDialog, setItemDialog] = useState<ItemDialogState>({
    open: false,
    name: '',
    categoryId: '',
  })
  const [areaDialog, setAreaDialog] = useState<AreaDialogState>({
    open: false,
    name: '',
  })

  const load = async () => {
    const [a, i] = await Promise.all([fetchStoreAreas(), fetchGroceryItems()])
    setAreas(a.sort((x, y) => x.sortOrder - y.sortOrder))
    setItems(i.sort((a, b) => a.name.localeCompare(b.name)))
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  // ── Item handlers ──────────────────────────────────────────────

  const openAddItem = () =>
    setItemDialog({ open: true, name: '', categoryId: areas[0]?.id ?? '' })

  const openEditItem = (item: GroceryItem) =>
    setItemDialog({ open: true, item, name: item.name, categoryId: item.categoryId })

  const closeItemDialog = () =>
    setItemDialog((d) => ({ ...d, open: false }))

  const saveItem = async () => {
    if (!itemDialog.name.trim() || !itemDialog.categoryId) return
    setSaving(true)
    try {
      if (itemDialog.item) {
        await updateGroceryItem(itemDialog.item.id, {
          name: itemDialog.name.trim(),
          categoryId: itemDialog.categoryId,
        })
        setItems((prev) =>
          prev
            .map((i) =>
              i.id === itemDialog.item!.id
                ? { ...i, name: itemDialog.name.trim(), categoryId: itemDialog.categoryId }
                : i
            )
            .sort((a, b) => a.name.localeCompare(b.name))
        )
      } else {
        const id = await addGroceryItem(itemDialog.name.trim(), itemDialog.categoryId)
        setItems((prev) =>
          [...prev, { id, name: itemDialog.name.trim(), categoryId: itemDialog.categoryId, isStaple: false }]
            .sort((a, b) => a.name.localeCompare(b.name))
        )
      }
      closeItemDialog()
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteItem = async (item: GroceryItem) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return
    await deleteGroceryItem(item.id)
    setItems((prev) => prev.filter((i) => i.id !== item.id))
  }

  // ── Area handlers ──────────────────────────────────────────────

  const openAddArea = () => setAreaDialog({ open: true, name: '' })

  const openEditArea = (area: StoreArea) =>
    setAreaDialog({ open: true, area, name: area.name })

  const closeAreaDialog = () =>
    setAreaDialog((d) => ({ ...d, open: false }))

  const saveArea = async () => {
    if (!areaDialog.name.trim()) return
    setSaving(true)
    try {
      if (areaDialog.area) {
        await updateStoreArea(areaDialog.area.id, { name: areaDialog.name.trim() })
        setAreas((prev) =>
          prev.map((a) =>
            a.id === areaDialog.area!.id ? { ...a, name: areaDialog.name.trim() } : a
          )
        )
      } else {
        const sortOrder = areas.length + 1
        const id = await addStoreArea(areaDialog.name.trim(), sortOrder)
        setAreas((prev) => [...prev, { id, name: areaDialog.name.trim(), sortOrder }])
      }
      closeAreaDialog()
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteArea = async (area: StoreArea) => {
    if (!window.confirm(`Delete "${area.name}"? Items in this area will need to be reassigned.`)) return
    await deleteStoreArea(area.id)
    setAreas((prev) => prev.filter((a) => a.id !== area.id))
  }

  const moveArea = async (index: number, direction: 'up' | 'down') => {
    const next = [...areas]
    const swapIndex = direction === 'up' ? index - 1 : index + 1
    ;[next[index], next[swapIndex]] = [next[swapIndex], next[index]]
    setAreas(next)
    await reorderStoreAreas(next)
  }

  return (
    <Box>
      <AppBar position="sticky">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Admin
          </Typography>
          <Typography variant="body2" sx={{ mr: 1, opacity: 0.8 }}>
            {user?.email}
          </Typography>
          <IconButton color="inherit" onClick={signOut}>
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="fullWidth">
        <Tab label="Items" />
        <Tab label="Areas" />
      </Tabs>

      <Container maxWidth="sm" sx={{ pt: 2 }}>
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
            <CircularProgress />
          </Box>
        )}

        {/* ── Items tab ── */}
        {!loading && tab === 0 && (
          <>
            <Button
              startIcon={<AddIcon />}
              variant="outlined"
              fullWidth
              onClick={openAddItem}
              sx={{ mb: 2 }}
            >
              Add Item
            </Button>
            <List disablePadding>
              {items.map((item, i) => {
                const area = areas.find((a) => a.id === item.categoryId)
                return (
                  <Box key={item.id}>
                    {i > 0 && <Divider />}
                    <ListItem disablePadding sx={{ py: 0.5 }}>
                      <ListItemText
                        primary={item.name}
                        secondary={area?.name ?? 'Unknown area'}
                        sx={{ pl: 1 }}
                      />
                      <ListItemSecondaryAction>
                        <IconButton size="small" onClick={() => openEditItem(item)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" onClick={() => handleDeleteItem(item)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                  </Box>
                )
              })}
            </List>
          </>
        )}

        {/* ── Areas tab ── */}
        {!loading && tab === 1 && (
          <>
            <Button
              startIcon={<AddIcon />}
              variant="outlined"
              fullWidth
              onClick={openAddArea}
              sx={{ mb: 2 }}
            >
              Add Area
            </Button>
            <List disablePadding>
              {areas.map((area, i) => (
                <Box key={area.id}>
                  {i > 0 && <Divider />}
                  <ListItem disablePadding sx={{ py: 0.5 }}>
                    <ListItemText primary={area.name} sx={{ pl: 1 }} />
                    <ListItemSecondaryAction>
                      <IconButton
                        size="small"
                        onClick={() => moveArea(i, 'up')}
                        disabled={i === 0}
                      >
                        <ArrowUpwardIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => moveArea(i, 'down')}
                        disabled={i === areas.length - 1}
                      >
                        <ArrowDownwardIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => openEditArea(area)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleDeleteArea(area)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                </Box>
              ))}
            </List>
          </>
        )}
      </Container>

      {/* ── Item dialog ── */}
      <Dialog open={itemDialog.open} onClose={closeItemDialog} fullWidth maxWidth="xs">
        <DialogTitle>{itemDialog.item ? 'Edit Item' : 'Add Item'}</DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <TextField
            autoFocus
            fullWidth
            label="Name"
            value={itemDialog.name}
            onChange={(e) => setItemDialog((d) => ({ ...d, name: e.target.value }))}
            onKeyDown={(e) => e.key === 'Enter' && saveItem()}
            margin="normal"
          />
          <TextField
            select
            fullWidth
            label="Area"
            value={itemDialog.categoryId}
            onChange={(e) => setItemDialog((d) => ({ ...d, categoryId: e.target.value }))}
            margin="normal"
          >
            {areas.map((a) => (
              <MenuItem key={a.id} value={a.id}>
                {a.name}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeItemDialog}>Cancel</Button>
          <Button
            variant="contained"
            onClick={saveItem}
            disabled={saving || !itemDialog.name.trim()}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Area dialog ── */}
      <Dialog open={areaDialog.open} onClose={closeAreaDialog} fullWidth maxWidth="xs">
        <DialogTitle>{areaDialog.area ? 'Edit Area' : 'Add Area'}</DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <TextField
            autoFocus
            fullWidth
            label="Name"
            value={areaDialog.name}
            onChange={(e) => setAreaDialog((d) => ({ ...d, name: e.target.value }))}
            onKeyDown={(e) => e.key === 'Enter' && saveArea()}
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeAreaDialog}>Cancel</Button>
          <Button
            variant="contained"
            onClick={saveArea}
            disabled={saving || !areaDialog.name.trim()}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
