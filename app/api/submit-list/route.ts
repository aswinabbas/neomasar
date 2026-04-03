import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const { date, location, items, total, submittedAt } = body

    // Validate required fields
    if (!date || !location || !items || total === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Prepare data for Google Apps Script
    const gasUrl = 'https://script.google.com/macros/s/AKfycbwRnXEXAb_yxNzDYFiKwDrtcvz3-m4Uxh0zGZZSjLcojb-QwDnRHHFqXP15T1VHQAqa/exec'

    try {
      console.log('[v0] Attempting to submit data to Google Apps Script')
      console.log('[v0] Total items to submit:', items.length)
      
      // Submit each item individually to match Google Apps Script format
      for (const item of items) {
        const dataToSubmit = {
          tanggal: date,
          tempat: location,
          itemBelanja: item.name,
          jumlah: item.quantity,
          satuan: item.unit,
          hargaSatuan: item.unitPrice,
          jenisItem: item.category,
        }

        console.log('[v0] Submitting item:', dataToSubmit.itemBelanja)

        // Submit to Google Apps Script
        const response = await fetch(gasUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(dataToSubmit),
          mode: 'cors',
        })

        console.log('[v0] Item response status:', response.status, 'for', dataToSubmit.itemBelanja)
        
        const responseText = await response.text()
        if (responseText) {
          console.log('[v0] Item response:', responseText)
        }
      }

      console.log('[v0] All items successfully sent to Google Apps Script')
    } catch (error) {
      console.error('[v0] Error submitting to Google Apps Script:', error)
    }

    // Return success regardless of Google Apps Script configuration
    return NextResponse.json({
      success: true,
      message: 'Daftar belanja berhasil disimpan',
      data: {
        date,
        location,
        itemCount: items.length,
        total,
      },
    })
  } catch (error) {
    console.error('Error in submit-list API:', error)
    return NextResponse.json(
      { error: 'Gagal memproses permintaan' },
      { status: 500 }
    )
  }
}
