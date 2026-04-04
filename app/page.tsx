'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { Plus, Trash2 } from 'lucide-react'

interface ShoppingList {
  id: string
  date: string
  location: string
  total: number
  items: number
  purchased?: number
  createdAt: string
}

export default function HomePage() {
  const [lists, setLists] = useState<ShoppingList[]>([])

  useEffect(() => {
    const savedLists = localStorage.getItem('shoppingLists')
    if (savedLists) {
      setLists(JSON.parse(savedLists))
    }
  }, [])

  const deleteList = (id: string) => {
    const updatedLists = lists.filter(list => list.id !== id)
    setLists(updatedLists)
    localStorage.setItem('shoppingLists', JSON.stringify(updatedLists))
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    } catch {
      return dateString
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Masar</h1>
            <p className="text-muted-foreground">Belanja cerdas, hemat terukur</p>
          </div>
        </div>

        {/* Create New List Button */}
        <Link href="/new-list" className="mb-8 block">
          <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 rounded-lg font-semibold">
            <Plus className="w-5 h-5 mr-2" />
            Buat Daftar Belanja Baru
          </Button>
        </Link>

        {/* Shopping Lists History */}
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-4">Riwayat Belanja</h2>

          {lists.length === 0 ? (
            <Card className="border border-border">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <p className="text-muted-foreground text-center">
                  Belum ada daftar belanja. Mulai dengan membuat daftar baru!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {lists.map((list) => (
                <Card
                  key={list.id}
                  className="border border-border hover:border-primary/50 transition-colors"
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4 -mb-1">
                      <h3 className="font-semibold text-foreground text-lg">
                        {list.location}
                      </h3>
                      <div className="text-right">
                        <p className="text-gray-500 font-semibold">
                          Rp {list.total.toLocaleString('id-ID')}
                        </p>
                        {/* <p className="text-gray-300 text-sm">
                          {list.items} item
                        </p> */}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">
                        {formatDate(list.date)}
                      </p>
                      <div className="text-right">
                        <p className="text-gray-300 text-sm">
                          {list.items} item
                        </p>
                      </div>
                      {/* <div className="flex gap-2">
                        <Link href={`/list/${list.id}`}>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="border-border"
                          >
                            Lihat
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteList(list.id)}
                          className="text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div> */}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
