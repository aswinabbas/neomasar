'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import { ChevronLeft, Plus, Trash2, Check, Edit2, X } from 'lucide-react'
import { useParams, useRouter } from 'next/navigation'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

interface ShoppingItem {
  id: string
  name: string
  quantity: number
  unit: string
  unitPrice: number
  category: string
  purchased: boolean
}

interface ListData {
  id: string
  date: string
  location: string
  items: ShoppingItem[]
  createdAt: string
}

const UNITS = ['Pcs', 'Kg', 'Liter', 'Botol', 'Box', 'Pak', 'Dozen', 'Lainnya']
const CATEGORIES = [
  'Sembako',
  'Sayur',
  'Buah',
  'Makanan/Minuman',
  'Kebutuhan Rumah',
  'Perawatan/Kesehatan',
  'Lainnya',
]

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  'Sembako': { bg: 'bg-orange-100', text: 'text-orange-700' },
  'Makanan/Minuman': { bg: 'bg-red-100', text: 'text-red-700' },
  'Kebutuhan Rumah': { bg: 'bg-blue-100', text: 'text-blue-700' },
  'Perawatan/Kesehatan': { bg: 'bg-green-100', text: 'text-green-700' },
  'Lainnya': { bg: 'bg-purple-100', text: 'text-purple-700' },
}

export default function EditListPage() {
  const params = useParams()
  const router = useRouter()
  const listId = params.id as string

  const [listData, setListData] = useState<ListData | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [quickAddName, setQuickAddName] = useState('')

  const [newItem, setNewItem] = useState({
    name: '',
    quantity: 1,
    unit: 'Pcs',
    customUnit: '',
    unitPrice: 0,
    category: 'Sembako',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem(`list-data-${listId}`)
    if (saved) {
      setListData(JSON.parse(saved))
    }
  }, [listId])

  const resetForm = () => {
    setNewItem({
      name: '',
      quantity: 1,
      unit: 'Pcs',
      customUnit: '',
      unitPrice: 0,
      category: 'Sembako',
    })
    setErrors({})
    setEditingId(null)
  }

  const handleQuickAdd = () => {
    if (!quickAddName.trim()) {
      setErrors({ quickAdd: 'Nama item harus diisi' })
      return
    }

    const item: ShoppingItem = {
      id: `item-${Date.now()}`,
      name: quickAddName,
      quantity: 1,
      unit: 'Pcs',
      unitPrice: 0,
      category: 'Sembako',
      purchased: false,
    }

    if (listData) {
      const updated = {
        ...listData,
        items: [...listData.items, item],
      }
      setListData(updated)
      localStorage.setItem(`list-data-${listId}`, JSON.stringify(updated))
    }

    setQuickAddName('')
    setErrors({})
  }

  const addOrUpdateItem = () => {
    const newErrors: Record<string, string> = {}

    if (!newItem.name.trim()) {
      newErrors.name = 'Nama item harus diisi'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    const finalUnit = newItem.unit === 'Lainnya' ? newItem.customUnit : newItem.unit

    if (editingId) {
      // Update existing item
      if (listData) {
        const updated = {
          ...listData,
          items: listData.items.map(item =>
            item.id === editingId
              ? {
                ...item,
                name: newItem.name,
                quantity: newItem.quantity,
                unit: finalUnit,
                unitPrice: newItem.unitPrice,
                category: newItem.category,
              }
              : item
          ),
        }
        setListData(updated)
        localStorage.setItem(`list-data-${listId}`, JSON.stringify(updated))
      }
    } else {
      // Add new item
      const item: ShoppingItem = {
        id: `item-${Date.now()}`,
        name: newItem.name,
        quantity: newItem.quantity,
        unit: finalUnit,
        unitPrice: newItem.unitPrice,
        category: newItem.category,
        purchased: false,
      }

      if (listData) {
        const updated = {
          ...listData,
          items: [...listData.items, item],
        }
        setListData(updated)
        localStorage.setItem(`list-data-${listId}`, JSON.stringify(updated))
      }
    }

    resetForm()
    setShowAddModal(false)
  }

  const deleteItem = (id: string) => {
    if (listData) {
      const updated = {
        ...listData,
        items: listData.items.filter(item => item.id !== id),
      }
      setListData(updated)
      localStorage.setItem(`list-data-${listId}`, JSON.stringify(updated))
    }
  }

  const editItem = (item: ShoppingItem) => {
    const isCustomUnit = !UNITS.includes(item.unit) && item.unit !== 'Lainnya'
    setNewItem({
      name: item.name,
      quantity: item.quantity,
      unit: isCustomUnit ? 'Lainnya' : item.unit,
      customUnit: isCustomUnit ? item.unit : '',
      unitPrice: item.unitPrice,
      category: item.category,
    })
    setEditingId(item.id)
    setShowAddModal(true)
  }

  const togglePurchased = (id: string) => {
    if (listData) {
      const updated = {
        ...listData,
        items: listData.items.map(item =>
          item.id === id ? { ...item, purchased: !item.purchased } : item
        ),
      }
      setListData(updated)
      localStorage.setItem(`list-data-${listId}`, JSON.stringify(updated))
    }
  }

  const calculateTotal = () => {
    if (!listData) return 0
    return listData.items.reduce((sum: number, item: ShoppingItem) => {
      return sum + item.quantity * item.unitPrice
    }, 0)
  }

  const unPurchasedItems = listData?.items.filter(item => !item.purchased) || []
  const purchasedItems = listData?.items.filter(item => item.purchased) || []

  const handleSubmit = async () => {
    if (!listData || listData.items.length === 0) {
      setErrors({ submit: 'Tambahkan minimal 1 item sebelum mengirim' })
      return
    }

    setIsSubmitting(true)

    try {
      const dataToSubmit = {
        date: listData.date,
        location: listData.location,
        items: listData.items,
        total: calculateTotal(),
        submittedAt: new Date().toISOString(),
      }

      const response = await fetch('/api/submit-list', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSubmit),
      })

      if (!response.ok) {
        throw new Error('Gagal mengirim data')
      }

      const savedLists = localStorage.getItem('shoppingLists')
      const lists = savedLists ? JSON.parse(savedLists) : []

      const purchasedCount = listData.items.filter((item: ShoppingItem) => item.purchased).length

      const historyEntry = {
        id: listData.id,
        date: listData.date,
        location: listData.location,
        total: calculateTotal(),
        items: listData.items.length,
        purchased: purchasedCount,
        createdAt: listData.createdAt,
      }

      lists.unshift(historyEntry)
      localStorage.setItem('shoppingLists', JSON.stringify(lists.slice(0, 20)))

      localStorage.removeItem(`list-data-${listId}`)

      router.push('/')
    } catch (error) {
      console.error('Error submitting list:', error)
      setErrors({ submit: 'Gagal mengirim data. Silakan coba lagi.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!listData) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <Link href="/">
          <Button variant="ghost" className="mb-6 -ml-2">
            <ChevronLeft className="w-5 h-5 mr-2" />
            Kembali
          </Button>
        </Link>

        {/* List Info */}
        <Card className="mb-6 border border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-1">
              <h1 className="text-2xl font-bold text-foreground">
                {listData.location}
              </h1>
              <div className="text-right">
                <p className="text-gray-500 font-semibold">
                  Rp {calculateTotal().toLocaleString('id-ID')}
                </p>
                <p className="text-gray-300 text-sm">
                  {listData.items.length} item
                </p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {new Date(listData.date).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </CardContent>
        </Card>

        {/* Quick Add Item */}
        <div className="mb-6 flex gap-3">
          <Input
            type="text"
            placeholder="Nama item belanja"
            value={quickAddName}
            onChange={(e) => {
              setQuickAddName(e.target.value)
              if (errors.quickAdd) setErrors({ ...errors, quickAdd: '' })
            }}
            onKeyPress={(e) => {
              if (e.key === 'Enter') handleQuickAdd()
            }}
            className={`flex-1 bg-input border ${errors.quickAdd ? 'border-destructive' : 'border-border'} text-foreground`}
          />
          <Button
            onClick={handleQuickAdd}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-4"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        {errors.quickAdd && (
          <p className="text-destructive text-sm mb-4">{errors.quickAdd}</p>
        )}

        {/* Modal for detailed form */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-end z-50">
            <Card className="w-full rounded-t-2xl border-b-0">
              <CardHeader className="border-b border-border flex flex-row items-center justify-between">
                <CardTitle className="text-lg">
                  {editingId ? 'Edit Item Belanja' : 'Tambah Item Belanja'}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowAddModal(false)
                    resetForm()
                  }}
                >
                  <X className="w-5 h-5" />
                </Button>
              </CardHeader>
              <CardContent className="pt-6 space-y-4 pb-6">
                {/* Item Name - Mandatory */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Nama Item <span className="text-destructive">*</span>
                  </label>
                  <Input
                    type="text"
                    placeholder="Contoh: Beras, Telur, Sabun"
                    value={newItem.name}
                    onChange={(e) => {
                      setNewItem({ ...newItem, name: e.target.value })
                      if (errors.name) setErrors({ ...errors, name: '' })
                    }}
                    className={`bg-input border ${errors.name ? 'border-destructive' : 'border-border'} text-foreground`}
                  />
                  {errors.name && (
                    <p className="text-destructive text-sm mt-1">{errors.name}</p>
                  )}
                </div>

                {/* Quantity and Unit */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Jumlah
                    </label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={newItem.quantity || ''}
                      onChange={(e) => {
                        setNewItem({
                          ...newItem,
                          quantity: e.target.value ? parseFloat(e.target.value) : 0,
                        })
                      }}
                      className="bg-input border border-border text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Satuan
                    </label>
                    <select
                      value={newItem.unit}
                      onChange={(e) => {
                        setNewItem({ ...newItem, unit: e.target.value, customUnit: '' })
                      }}
                      className="w-full px-3 py-2 bg-input border border-border text-foreground rounded-md"
                    >
                      {UNITS.map((unit, index) => (
                        <option key={`${unit}-${index}`} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Custom Unit Input */}
                {newItem.unit === 'Lainnya' && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Satuan Custom
                    </label>
                    <Input
                      type="text"
                      placeholder="Contoh: Pak, Kaleng, Tube"
                      value={newItem.customUnit}
                      onChange={(e) =>
                        setNewItem({ ...newItem, customUnit: e.target.value })
                      }
                      className="bg-input border border-border text-foreground"
                    />
                  </div>
                )}

                {/* Unit Price */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Harga per Satuan (Rp)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={newItem.unitPrice || ''}
                    onChange={(e) => {
                      setNewItem({
                        ...newItem,
                        unitPrice: e.target.value ? parseInt(e.target.value) : 0,
                      })
                    }}
                    className="bg-input border border-border text-foreground"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Kategori
                  </label>
                  <select
                    value={newItem.category}
                    onChange={(e) =>
                      setNewItem({ ...newItem, category: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-input border border-border text-foreground rounded-md"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={addOrUpdateItem}
                    className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    {editingId ? 'Simpan Perubahan' : 'Tambah Item'}
                  </Button>
                  <Button
                    onClick={() => {
                      setShowAddModal(false)
                      resetForm()
                    }}
                    variant="outline"
                    className="flex-1 border-border"
                  >
                    Batal
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Items List */}
        {listData.items.length > 0 && (
          <div className="mb-6 space-y-3">
            {/* Unpurchased Items */}
            {unPurchasedItems.map(item => (
              <div
                key={item.id}
                className="flex items-start gap-3 p-3 bg-card border border-border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <button
                  onClick={() => togglePurchased(item.id)}
                  className="shrink-0 w-6 h-6 rounded border-2 border-primary hover:bg-primary/10 transition-colors mt-0.5"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground">{item.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Rp {(item.quantity * item.unitPrice).toLocaleString('id-ID')}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {item.quantity} {item.unit} × Rp{' '}
                    {item.unitPrice.toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => editItem(item)}
                      className="h-8 w-8 p-0 text-foreground hover:bg-primary/10"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteItem(item.id)}
                      className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded ${CATEGORY_COLORS[item.category]?.bg || 'bg-muted'} ${CATEGORY_COLORS[item.category]?.text || 'text-foreground'}`}>
                    {item.category}
                  </span>
                </div>
              </div>
            ))}

            {/* Purchased Items */}
            {purchasedItems.length > 0 && (
              <>
                <div className="my-4 border-t border-border pt-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase">
                    Sudah Dibeli
                  </p>
                </div>
                {purchasedItems.map(item => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 p-3 bg-muted/30 border border-border rounded-lg opacity-60"
                  >
                    <button
                      onClick={() => togglePurchased(item.id)}
                      className="shrink-0 w-6 h-6 rounded border-2 border-primary bg-primary flex items-center justify-center mt-0.5"
                    >
                      <Check className="w-4 h-4 text-primary-foreground" />
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground line-through">
                        {item.name}
                      </p>
                      <p className="text-sm text-muted-foreground line-through">
                        Rp {(item.quantity * item.unitPrice).toLocaleString('id-ID')}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 line-through">
                        {item.quantity} {item.unit} × Rp{' '}
                        {item.unitPrice.toLocaleString('id-ID')}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => editItem(item)}
                          className="h-8 w-8 p-0 text-foreground hover:bg-primary/10"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteItem(item.id)}
                          className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded ${CATEGORY_COLORS[item.category]?.bg || 'bg-muted'} ${CATEGORY_COLORS[item.category]?.text || 'text-foreground'}`}>
                        {item.category}
                      </span>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* Submit Button */}
        {listData.items.length > 0 && (
          <Button
            onClick={() => setShowConfirmModal(true)}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 font-semibold mb-4"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Mengirim...' : 'Kirim Daftar Belanja'}
          </Button>
        )}

        {errors.submit && (
          <div className="p-4 bg-destructive/10 border border-destructive rounded-lg">
            <p className="text-destructive text-sm">{errors.submit}</p>
          </div>
        )}
      </div>

      <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Konfirmasi Pengiriman</DialogTitle>
          </DialogHeader>
          <p>Apakah Anda yakin ingin mengirim daftar belanja ini?</p>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowConfirmModal(false)}>
              Batal
            </Button>
            <Button
              onClick={() => {
                setShowConfirmModal(false)
                handleSubmit()
              }}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Mengirim...' : 'Ya, Kirim'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
