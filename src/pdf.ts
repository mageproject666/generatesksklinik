import pdfMake from 'pdfmake/build/pdfmake'
import pdfFonts from 'pdfmake/build/vfs_fonts'

pdfMake.vfs = pdfFonts.pdfMake?.vfs || pdfFonts

export function getBase64FromImageUrl(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'Anonymous'
    img.onload = function () {
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      ctx!.drawImage(img, 0, 0)
      const dataURL = canvas.toDataURL('image/png')
      resolve(dataURL)
    }
    img.onerror = function () {
      reject(new Error('Failed to load image'))
    }
    img.src = url
  })
}

export async function generatePDF(data: any) {
  // Helper function to get image (either from uploaded file or URL)
  const getImageData = async (preview: string, fallbackUrl: string) => {
    if (preview) {
      // If preview starts with 'data:', it's a base64 string from file upload
      if (preview.startsWith('data:')) {
        return preview
      }
      // If preview starts with 'http', it's a URL - convert to base64
      if (preview.startsWith('http')) {
        return await getBase64FromImageUrl(preview)
      }
      // Otherwise treat as URL
      return await getBase64FromImageUrl(preview)
    }
    // Fallback to default image
    return await getBase64FromImageUrl(fallbackUrl)
  }

  const logoBase64 = await getImageData(data.logoPreview, 'maros.png')
  const logoPkm = await getImageData(data.pkmPreview, 'logo-puskesmas.png')
  const stempel = await getImageData(data.stempelPreview, 'stempel.png')
  const ttd = await getImageData(data.ttdPreview, 'ttd.png')

  let stempelXOffset =
    parseInt(data.stempelXOffset) || 0
  let stempelYOffset =
    parseInt(data.stempelYOffset) || -40
  let ttdXOffset = parseInt(data.ttdXOffset) || 0
  let ttdYOffset =
    parseInt(data.ttdYOffset) || -120

  stempelXOffset = Math.max(Math.min(stempelXOffset, 50), -50)
  stempelYOffset = Math.max(Math.min(stempelYOffset, 50), -50)
  ttdXOffset = Math.max(Math.min(ttdXOffset, 50), -50)
  ttdYOffset = Math.max(Math.min(ttdYOffset, 140), -140)

  // Format dates to Indonesian format (04 Juli 2025)
  const formatIndonesianDate = (dateString: string): string => {
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ]
    
    const date = new Date(dateString)
    const day = date.getDate().toString().padStart(2, '0')
    const month = months[date.getMonth()]
    const year = date.getFullYear()
    
    return `${day} ${month} ${year}`
  }

  const formattedStartDate = formatIndonesianDate(data.startDate)
  const formattedEndDate = formatIndonesianDate(data.endDate)
  const formattedLetterDate = formatIndonesianDate(data.letterDate)

  // Define the document definition
  const docDefinition: any = {
    images: {
      logo: logoBase64,
      pkm: logoPkm,
      stempel: stempel,
      ttd: ttd,
    },
    content: [
      {
        style: 'tableExample',
        table: {
          widths: [100, '*', 100],
          heights: [60, 30, 10], // Menentukan tinggi setiap baris

          body: [
            [
              {
                image: 'logo',
                width: 60,
                height: 70, // Tentukan tinggi tetap
                alignment: 'center',
                fit: [60, 70], // Pastikan gambar fit dalam dimensi yang ditentukan
              },
              {
                text: `PEMERINTAH ${data.cityName} \n DINAS KESEHATAN \n ${data.puskesmasName}`,
                alignment: 'center',
                style: 'header',
              },
              {
                image: 'pkm',
                width: 50,
                alignment: 'center',
                margin: [0, 0, 0, 0],
              },
            ],
            [
              { text: '', alignment: 'center' },
              {
                text: `${data.address} \n Telepon : ${data.phone}`,
                alignment: 'center',
                margin: [0, -10, 0, 0], // Sesuaikan margin atas
              },
              { text: '', alignment: 'center' },
            ],
            [
              { text: '', alignment: 'center' },
              { text: '', alignment: 'center', style: 'small' },
              { text: '', alignment: 'center' },
            ],
          ],
        },
        layout: 'noBorders',
      },
      {
        canvas: [
          {
            type: 'line',
            x1: 0,
            y1: 0,
            x2: 510,
            y2: 0,
            lineWidth: 1,
          },
        ],
        margin: [0, -10, 0, 10],
      },
      {
        text: 'SURAT KETERANGAN SAKIT',
        style: ['subheader', 'boldUnderline'],
        alignment: 'center',
      },
      {
        text: `No.${data.letterNumber} `,
        alignment: 'center',
        margin: [0, -5, 0, 15],
      },
      {
        text: 'Yang bertanda tangan di bawah ini menerangkan bahwa:',
        margin: [0, 0, 0, 10],
      },
      {
        style: 'tableExample',
        table: {
          widths: [130, '*'],
          body: [
            [
              { text: 'Nama', margin: [40, 3, 0, 0] },
              { text: `: ${data.patientName}`, margin: [0, 3, 0, 0] },
            ],
            [
              { text: 'Umur', margin: [40, 3, 0, 0] },
              { text: `: ${data.age} Tahun`, margin: [0, 3, 0, 0] },
            ],
            [
              { text: 'Jenis Kelamin', margin: [40, 3, 0, 0] },
              { text: `: ${data.gender}`, margin: [0, 3, 0, 0] },
            ],
            [
              { text: 'Alamat', margin: [40, 3, 0, 0] },
              { text: `: ${data.patientAddress}`, margin: [0, 3, 0, 0] },
            ],
            [
              { text: 'Pekerjaan', margin: [40, 3, 0, 0] },
              { text: `: ${data.occupation}`, margin: [0, 3, 0, 0] },
            ],
            [
              { text: 'Diagnosa', margin: [40, 3, 0, 0] },
              { text: `: ${data.diagnosis}`, margin: [0, 3, 0, 0] },
            ],
          ],
        },
        layout: 'noBorders',
      },
      {
        text: `Bahwa pada pemeriksaan kesehatan pada saat ini ternyata dalam keadaan Sakit, sehingga perlu `,
        margin: [0, 10, 0, 5],
      },
      {
        text: `istirahat selama ${data.sickDays} hari, mulai tanggal ${formattedStartDate} s/d ${formattedEndDate}.`,
        margin: [0, 0, 0, 15],
      },
      {
        text: `Demikian surat keterangan ini dibuat agar digunakan sebagaimana mestinya.`,
        margin: [0, 0, 0, 20],
      },
      {
        table: {
          widths: [100, 200, 200],
          body: [
            [
              { text: '' },
              { text: '' },
              {
                text: `${data.cityName}, ${formattedLetterDate} \n  Dokter Pemeriksa,`,
                alignment: 'center',
              },
            ],
            [
              { text: '\n' },
              { text: '' },
              {
                image: 'stempel',
                width: 150,
                alignment: 'center',
                margin: [stempelXOffset, stempelYOffset, 0, 0], // Terapkan offset di sini
              },
            ],
            [
              { text: '\n' },
              { text: '' },
              {
                image: 'ttd',
                width: 130,
                height: 130,
                fit: [130, 130],
                opacity: 0.9,
                alignment: 'center',

                margin: [ttdXOffset, ttdYOffset, 0, 0], // Terapkan offset di sini
              },
            ],
            [{ text: '\n' }, { text: '' }, { text: '' }],
            [
              { text: '' },
              { text: '' },
              {
                absolutePosition: { x: 360, y: 550 }, // Sesuaikan x dan y sesuai kebutuhan (x: 400 untuk tengah kanan, y: 700 untuk posisi bawah)
                text: `dr ${data.namaTtd}`,
                alignment: 'center',
              },
            ],
          ],
        },
        layout: 'noBorders',
      },
    ],
    styles: {
      header: {
        fontSize: 15,
        bold: true,
        alignment: 'center',
        margin: [0, 0, 0, 3],
      },
      normal: {
        fontSize: 12,
        margin: [0, 0, 0, 0],
      },
      small: {
        fontSize: 10,
        margin: [0, 5, 0, 5],
      },
      italic: {
        italics: true,
        fontSize: 11,
      },
      underline: {
        decoration: 'underline',
        fontSize: 11,
      },
      bold: {
        bold: true,
      },
      boldUnderline: {
        bold: true,
        decoration: 'underline',
      },
      subheader: {
        fontSize: 14,
        bold: true,
        margin: [0, 0, 0, 5],
      },
    },
  }

  // Generate PDF
  const pdfDocGenerator = pdfMake.createPdf(docDefinition)

  // Check if this is a download request
  if (data.filename) {
    // Download PDF with custom filename
    pdfDocGenerator.download(data.filename)
  } else {
    // Get PDF as base64 string for preview
    pdfDocGenerator.getBase64((pdfData) => {
      const iframe = document.getElementById('pdfPreview') as HTMLIFrameElement
      if (iframe) {
        iframe.src = 'data:application/pdf;base64,' + pdfData
      }
    })
  }
}
