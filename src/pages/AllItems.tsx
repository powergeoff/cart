import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
  ListItemIcon,
  CircularProgress,
  Box,
  BottomNavigation,
  BottomNavigationAction,
  Chip,
} from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked'
import HomeIcon from '@mui/icons-material/Home'
import ListIcon from '@mui/icons-material/List'
import { useShoppingList } from '../store/shoppingList'
import { fetchStoreAreas, fetchGroceryItems } from '../services/catalogService'
import { groupItemsByArea } from '../lib/catalogUtils'
import type { GroceryItem, StoreArea } from '../types'

export default function AllItems() {
  const navigate = useNavigate()
  const { selectedIds, toggleItem } = useShoppingList()

  const [areas, setAreas] = useState<StoreArea[]>([])
  const [allItems, setAllItems] = useState<GroceryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedAreas, setExpandedAreas] = useState<Set<string>>(new Set())

  useEffect(() => {
    Promise.all([fetchStoreAreas(), fetchGroceryItems()]).then(([a, i]) => {
      setAreas(a.sort((x, y) => x.sortOrder - y.sortOrder))
      setAllItems(i)
      setLoading(false)
    })
  }, [])

  const sections = groupItemsByArea(
    allItems.map((i) => ({ ...i })).sort((a, b) => a.name.localeCompare(b.name)),
    areas
  )

  const handleToggleArea = (areaId: string) => {
    setExpandedAreas((prev) => {
      const next = new Set(prev)
      next.has(areaId) ? next.delete(areaId) : next.add(areaId)
      return next
    })
  }

  return (
    <Box sx={{ pb: 8 }}>
      <AppBar position="sticky">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            All Items
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 2 }}>
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
            <CircularProgress />
          </Box>
        )}

        {!loading &&
          sections.map(({ area, items }) => {
            const selectedCount = items.filter((i) => selectedIds.includes(i.id)).length
            const expanded = expandedAreas.has(area.id)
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
                  {selectedCount > 0 && (
                    <Chip
                      label={selectedCount}
                      size="small"
                      color="primary"
                      sx={{ mr: 1 }}
                    />
                  )}
                </AccordionSummary>
                <AccordionDetails sx={{ p: 0 }}>
                  <List disablePadding>
                    {items.map((item) => {
                      const selected = selectedIds.includes(item.id)
                      return (
                        <ListItemButton
                          key={item.id}
                          onClick={() => toggleItem(item.id)}
                        >
                          <ListItemIcon sx={{ minWidth: 36 }}>
                            {selected ? (
                              <CheckCircleIcon color="primary" />
                            ) : (
                              <RadioButtonUncheckedIcon color="disabled" />
                            )}
                          </ListItemIcon>
                          <ListItemText
                            primary={item.name}
                            slotProps={{
                              primary: {
                                sx: selected ? { fontWeight: 600 } : undefined,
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
      </Container>

      <BottomNavigation
        value={1}
        sx={{ position: 'fixed', bottom: 0, left: 0, right: 0 }}
      >
        <BottomNavigationAction
          label="List"
          icon={<HomeIcon />}
          onClick={() => navigate('/')}
        />
        <BottomNavigationAction label="All Items" icon={<ListIcon />} />
      </BottomNavigation>
    </Box>
  )
}
