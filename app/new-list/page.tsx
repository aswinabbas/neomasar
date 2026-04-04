'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function NewListPage() {
  const router = useRouter()
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [location, setLocation] = useState('')
  const [errors, setErrors] = useState<{ date?: string; location?: string }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (isSubmitting) return

    setIsSubmitting(true)

    const newErrors: { date?: string; location?: string } = {}

    if (!date) {
      newErrors.date = 'Tanggal harus diisi'
    }
    if (!location.trim()) {
      newErrors.location = 'Lokasi harus diisi'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      setIsSubmitting(false)
      return
    }

    // Store list metadata and redirect to edit
    const listId = `list-${Date.now()}`
    const listData = {
      id: listId,
      date,
      location,
      items: [],
      createdAt: new Date().toISOString(),
    }

    localStorage.setItem(`list-data-${listId}`, JSON.stringify(listData))

    setTimeout(() => {
      router.push(`/list/${listId}`)
    }, 1000) // Simulate loading delay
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

        <Card className="border border-border">
          <CardHeader className="border-b border-border">
            <CardTitle className="text-2xl">Buat Daftar Belanja Baru</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Date Field */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Tanggal Belanja
                </label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value)
                    if (errors.date) {
                      setErrors({ ...errors, date: undefined })
                    }
                  }}
                  className={`bg-input border ${errors.date ? 'border-destructive' : 'border-border'} text-foreground`}
                />
                {errors.date && (
                  <p className="text-destructive text-sm mt-1">{errors.date}</p>
                )}
              </div>

              {/* Location Field */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Lokasi Belanja
                </label>
                <Input
                  type="text"
                  placeholder="Contoh: Alfamart, Indomaret, Pasar Tradisional"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value)
                    if (errors.location) {
                      setErrors({ ...errors, location: undefined })
                    }
                  }}
                  className={`bg-input border ${errors.location ? 'border-destructive' : 'border-border'} text-foreground placeholder:text-muted-foreground`}
                />
                {errors.location && (
                  <p className="text-destructive text-sm mt-1">{errors.location}</p>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 font-semibold"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Loading...' : 'Lanjutkan ke Daftar Item'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
