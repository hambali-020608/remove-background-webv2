import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    // Ambil form-data dari request
    const formData = await request.formData()
    const uploadedFile = formData.get('file')

    if (!(uploadedFile instanceof File)) {
      return NextResponse.json(
        { success: false, message: 'File is required' },
        { status: 400 }
      )
    }

    // Buat ulang FormData untuk dikirim ke removebg.one
    const forwardForm = new FormData()
    forwardForm.append('file', uploadedFile)

    // Kirim ke removebg.one
    const removeBgResponse = await fetch('https://removebg.one/api/predict/v2', {
      method: 'POST',
      body: forwardForm,
      headers: {
        accept: 'application/json',
        Referer: 'https://removebg.one/upload',
      },
    })

    if (!removeBgResponse.ok) {
      const errorText = await removeBgResponse.text()
      console.error('Remove.bg API error:', errorText)
      throw new Error(`Remove.bg API failed: ${removeBgResponse.status}`)
    }

    const result = await removeBgResponse.json()
    const data = result.data

    const responseBody = {
      success: true,
      original: data.url,
      cutout: data.cutoutUrl,
      mask: data.maskUrl,
    }

    return NextResponse.json(responseBody)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('❌ Error:', message)

    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    )
  }
}
