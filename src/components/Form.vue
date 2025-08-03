<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { generatePDF } from '../pdf'
import ttdNamesData from '../data/ttd-names.json'

const cityName = ref('')
const puskesmasName = ref('')

function handleCityNameInput(event: Event) {
  const input = event.target as HTMLInputElement
  const uppercaseValue = input.value.toUpperCase()
  cityName.value = uppercaseValue
  input.value = uppercaseValue
}

function handlePuskesmasNameInput(event: Event) {
  const input = event.target as HTMLInputElement
  const uppercaseValue = input.value.toUpperCase()
  puskesmasName.value = uppercaseValue
  input.value = uppercaseValue
}
const address = ref('')
const phone = ref('')
const patientName = ref('')
const age = ref(0)
const patientAddress = ref('')
const occupation = ref('')
const diagnosis = ref('')
const gender = ref('Laki-laki')
const startDate = ref('')
const endDate = ref('')
const sickDays = ref(0)
const letterDate = ref('')
const letterNumber = ref('')
const namaTtd = ref('')
const ttdNames = ref(ttdNamesData.ttdNames)

// LocalStorage key
const STORAGE_KEY = 'sks-form-data'

// Save form data to localStorage
function saveFormData() {
  const formData = {
    cityName: cityName.value,
    puskesmasName: puskesmasName.value,
    address: address.value,
    phone: phone.value,
    patientName: patientName.value,
    age: age.value,
    patientAddress: patientAddress.value,
    occupation: occupation.value,
    diagnosis: diagnosis.value,
    gender: gender.value,
    startDate: startDate.value,
    endDate: endDate.value,
    sickDays: sickDays.value,
    letterDate: letterDate.value,
    letterNumber: letterNumber.value,
    namaTtd: namaTtd.value,
    letterPrefix: letterPrefix.value,
    letterMiddle: letterMiddle.value,
    letterMonth: letterMonth.value,
    letterYear: letterYear.value,
    pkmUrl: pkmUrl.value,
    logoUrl: logoUrl.value,
    stempelUrl: stempelUrl.value,
    ttdUrl: ttdUrl.value,
    stempelXOffset: stempelXOffset.value,
    stempelYOffset: stempelYOffset.value,
    ttdXOffset: ttdXOffset.value,
    ttdYOffset: ttdYOffset.value,
    useTodayDate: useTodayDate.value
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(formData))
}

// Load form data from localStorage
function loadFormData() {
  const savedData = localStorage.getItem(STORAGE_KEY)
  if (savedData) {
    try {
      const formData = JSON.parse(savedData)
      cityName.value = formData.cityName || ''
      puskesmasName.value = formData.puskesmasName || ''
      address.value = formData.address || ''
      phone.value = formData.phone || ''
      patientName.value = formData.patientName || ''
      age.value = formData.age || 0
      patientAddress.value = formData.patientAddress || ''
      occupation.value = formData.occupation || ''
      diagnosis.value = formData.diagnosis || ''
      gender.value = formData.gender || 'Laki-laki'
      startDate.value = formData.startDate || ''
      endDate.value = formData.endDate || ''
      sickDays.value = formData.sickDays || 0
      letterDate.value = formData.letterDate || ''
      letterNumber.value = formData.letterNumber || ''
      namaTtd.value = formData.namaTtd || ''
      letterPrefix.value = formData.letterPrefix || '77'
      letterMiddle.value = formData.letterMiddle || 'PKM-FF'
      letterMonth.value = formData.letterMonth || 'VII'
      letterYear.value = formData.letterYear || '2025'
      pkmUrl.value = formData.pkmUrl || 'https://raw.githubusercontent.com/makbar666/master-ttd/refs/heads/main/assets/logo-puskesmas.png'
      logoUrl.value = formData.logoUrl || ''
      stempelUrl.value = formData.stempelUrl || ''
      ttdUrl.value = formData.ttdUrl || ''
      stempelXOffset.value = formData.stempelXOffset || 0
      stempelYOffset.value = formData.stempelYOffset || -40
      ttdXOffset.value = formData.ttdXOffset || 0
      ttdYOffset.value = formData.ttdYOffset || -130
      useTodayDate.value = formData.useTodayDate || false
    } catch (error) {
      console.error('Error loading form data:', error)
    }
  }
}

const letterPrefix = ref('77')
const letterMiddle = ref('PKM-FF')
const letterMonth = ref('VII')
const letterYear = ref('2025')

const pkmPreview = ref('')
const logoPreview = ref('')
const stempelPreview = ref('')
const ttdPreview = ref('')

const pkmUrl = ref('https://raw.githubusercontent.com/makbar666/master-ttd/refs/heads/main/assets/logo-puskesmas.png')
const logoUrl = ref('')
const stempelUrl = ref('')
const ttdUrl = ref('')

const stempelXOffset = ref(0)
const stempelYOffset = ref(-40)
const ttdXOffset = ref(0)
const ttdYOffset = ref(-130)

// Modal state
const showLogoModal = ref(false)
const logoSearchResults = ref([])
const isLoadingLogos = ref(false)
const searchQuery = ref('')
const loadingImages = ref(new Set())

// TTD Modal state
const showTtdModal = ref(false)
const ttdSearchResults = ref([])
const isLoadingTtds = ref(false)
const ttdSearchQuery = ref('')
const loadingTtdImages = ref(new Set())

// Address search state
const addressSuggestions = ref([])
const isLoadingAddress = ref(false)
const showAddressSuggestions = ref(false)
const addressSearchTimeout = ref(null)

// Today checkbox state
const useTodayDate = ref(false)

// PDF generation state (simplified)

// Stempel generator modal state
const showStempelModal = ref(false)
const stempelTextAtas = ref('')
const stempelTextTengah = ref('')
const stempelTextBawah = ref('')
const stempelTextMelengkungBawah = ref('★ DINAS KESEHATAN ★')
const useSameAsLetter = ref(false)
let stempelCanvas = null

function handleImageUpload(event: Event, previewId: string) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      if (previewId === 'pkmPreview') {
        pkmPreview.value = e.target?.result as string
        pkmUrl.value = ''
      } else if (previewId === 'logoPreview') {
        logoPreview.value = e.target?.result as string
        logoUrl.value = ''
      } else if (previewId === 'stempelPreview') {
        stempelPreview.value = e.target?.result as string
        stempelUrl.value = ''
      } else if (previewId === 'ttdPreview') {
        ttdPreview.value = e.target?.result as string
        ttdUrl.value = ''
      }
    }
    reader.readAsDataURL(file)
  }
}

function loadImageFromUrl(previewId: string) {
  if (previewId === 'pkmPreview' && pkmUrl.value) {
    pkmPreview.value = pkmUrl.value
  } else if (previewId === 'logoPreview' && logoUrl.value) {
    logoPreview.value = logoUrl.value
  } else if (previewId === 'stempelPreview' && stempelUrl.value) {
    stempelPreview.value = stempelUrl.value
  } else if (previewId === 'ttdPreview' && ttdUrl.value) {
    ttdPreview.value = ttdUrl.value
  }
}

function generateRandomLetterNumber() {
  const randomSecond = Math.floor(Math.random() * 10)
  const randomThird = String(Math.floor(Math.random() * 51)).padStart(3, '0')

  letterNumber.value = `${letterPrefix.value}${randomSecond}.${randomThird}/${letterMiddle.value}/${letterMonth.value}/${letterYear.value}`
}

function generateRandomPhone() {
  const prefixes = ['0812', '0823', '0852', '0853']
  const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)]

  // Generate 8 random digits for the remaining part
  let remainingDigits = ''
  for (let i = 0; i < 8; i++) {
    remainingDigits += Math.floor(Math.random() * 10)
  }

  // Format: 0000-0000-0000
  const formatted = `${randomPrefix}-${remainingDigits.substring(0, 4)}-${remainingDigits.substring(4, 8)}`
  phone.value = formatted
}

function resetOffset() {
  stempelXOffset.value = 0
  stempelYOffset.value = -40
  ttdXOffset.value = 0
  ttdYOffset.value = -130
  saveFormData()
}

// Load form data on component mount
onMounted(() => {
  loadFormData()
})

// Function to process city name (remove KOTA/KABUPATEN prefix)
function processCityName(cityName: string): string {
  const cleanedName = cityName.trim().toUpperCase()
  // Remove common prefixes
  const prefixes = ['KOTA ', 'KABUPATEN ', 'KAB. ', 'KAB ']

  for (const prefix of prefixes) {
    if (cleanedName.startsWith(prefix)) {
      return cleanedName.substring(prefix.length).trim()
    }
  }

  return cleanedName
}

// Open logo search modal
function openLogoSearch() {
  showLogoModal.value = true
  logoSearchResults.value = []
  searchQuery.value = ''
}

// Close logo search modal
function closeLogoModal() {
  showLogoModal.value = false
  logoSearchResults.value = []
  searchQuery.value = ''
  loadingImages.value.clear()
}

// Open TTD search modal
function openTtdSearch() {
  showTtdModal.value = true
  ttdSearchResults.value = []
  ttdSearchQuery.value = ''
  // Auto-load TTDs when modal opens
  searchTtds()
}

// Close TTD search modal
function closeTtdModal() {
  showTtdModal.value = false
  ttdSearchResults.value = []
  ttdSearchQuery.value = ''
  loadingTtdImages.value.clear()
}

// Search logos from GitHub repository (using ditorifadli's logo-wilayah-indonesia)
async function searchLogos() {
  isLoadingLogos.value = true

  try {
    // Read list.txt file to get clean filenames
    const listResponse = await fetch('https://raw.githubusercontent.com/makbar666/master-ttd/refs/heads/main/list.txt')
    const listText = await listResponse.text()

    // Base URL for images from ditorifadli repository
    const imageBaseUrl = 'https://raw.githubusercontent.com/ditorifadli/logo-wilayah-indonesia/refs/heads/main'

    // Split by lines and filter out empty lines
    const filenames = listText.split('\n').filter(line => line.trim() && line.includes('.png'))

    // Convert filenames to logo objects
    const githubLogos = filenames.map(filename => {
      const cleanFilename = filename.trim()

      // Extract type and name from filename (e.g., "Kabupaten_Aceh_Barat.png")
      const withoutExt = cleanFilename.replace('.png', '')
      const parts = withoutExt.split('_')

      if (parts.length >= 2) {
        const type = parts[0] // "Kabupaten" or "Kota"
        const name = parts.slice(1).join(' ') // Join remaining parts with spaces
        const displayName = `${type} ${name}`

        return {
          name: displayName,
          url: `${imageBaseUrl}/Kabupaten/${cleanFilename}`,
          type: type,
          filename: cleanFilename
        }
      }

      return null
    }).filter(Boolean) // Remove null values

    // Filter based on search query if provided
    let filteredLogos = githubLogos

    if (searchQuery.value.trim()) {
      filteredLogos = githubLogos.filter(logo =>
        logo.name.toLowerCase().includes(searchQuery.value.toLowerCase())
      )
    }

    logoSearchResults.value = filteredLogos

  } catch (error) {
    console.error('Error loading logos from list.txt:', error)
    // Fallback to basic logos if loading fails
    logoSearchResults.value = [
      {
        name: 'Kabupaten Maros',
        url: 'https://raw.githubusercontent.com/ditorifadli/logo-wilayah-indonesia/refs/heads/main/Kabupaten/Kabupaten_Maros.png',
        type: 'Kabupaten',
        filename: 'Kabupaten_Maros.png'
      },
      {
        name: 'Kota Makassar',
        url: 'https://raw.githubusercontent.com/ditorifadli/logo-wilayah-indonesia/refs/heads/main/Kabupaten/Kota_Makassar.png',
        type: 'Kota',
        filename: 'Kota_Makassar.png'
      },
      {
        name: 'Kabupaten Gowa',
        url: 'https://raw.githubusercontent.com/ditorifadli/logo-wilayah-indonesia/refs/heads/main/Kabupaten/Kabupaten_Gowa.png',
        type: 'Kabupaten',
        filename: 'Kabupaten_Gowa.png'
      }
    ]
  } finally {
    isLoadingLogos.value = false
  }
}

// Select logo from modal
function selectLogo(selectedLogoUrl: string) {
  logoPreview.value = selectedLogoUrl
  logoUrl.value = ''
  closeLogoModal()
  saveFormData()
}

// Handle image loading error
function handleImageError(url: string, event: Event) {
  loadingImages.value.delete(url)
  const img = event.target as HTMLImageElement
  img.style.display = 'none'
}

// Search logos based on query
function performSearch() {
  if (searchQuery.value.trim().length < 2) {
    alert('Masukkan minimal 2 karakter untuk pencarian')
    return
  }
  loadingImages.value.clear()
  searchLogos()
}

// Search TTDs from GitHub repository
async function searchTtds() {
  isLoadingTtds.value = true

  try {
    // Read ttd.txt file to get TTD filenames
    const ttdResponse = await fetch('https://raw.githubusercontent.com/makbar666/master-ttd/refs/heads/main/ttd.txt')
    const ttdText = await ttdResponse.text()

    // Base URL for TTD images from GitHub repo
    const imageBaseUrl = 'https://raw.githubusercontent.com/makbar666/master-ttd/refs/heads/main/ttd'

    // Split by lines and filter out empty lines
    const filenames = ttdText.split('\n').filter(line => line.trim() && line.includes('.png'))

    // Convert filenames to TTD objects
    const githubTtds = filenames.map((filename, index) => {
      const cleanFilename = filename.trim()

      // Create display name from filename
      const withoutExt = cleanFilename.replace('.png', '')
      let displayName = `Tanda Tangan ${index + 1}`

      // Try to create a more meaningful name from filename
      if (withoutExt.startsWith('ttd')) {
        const number = withoutExt.replace('ttd', '')
        displayName = `TTD ${number}`
      } else if (withoutExt.includes('signature')) {
        const number = withoutExt.replace('signature', '')
        displayName = `Signature ${number}`
      } else if (withoutExt.includes('sign')) {
        const number = withoutExt.replace('sign', '')
        displayName = `Sign ${number}`
      } else {
        // Use filename as display name with proper formatting
        displayName = withoutExt.charAt(0).toUpperCase() + withoutExt.slice(1)
      }

      return {
        name: displayName,
        url: `${imageBaseUrl}/${cleanFilename}`,
        filename: cleanFilename
      }
    })

    // Filter based on search query if provided
    let filteredTtds = githubTtds

    if (ttdSearchQuery.value.trim()) {
      filteredTtds = githubTtds.filter(ttd =>
        ttd.name.toLowerCase().includes(ttdSearchQuery.value.toLowerCase()) ||
        ttd.filename.toLowerCase().includes(ttdSearchQuery.value.toLowerCase())
      )
    }

    ttdSearchResults.value = filteredTtds

  } catch (error) {
    console.error('Error loading TTDs from ttd.txt:', error)
    // Fallback to basic TTDs if loading fails
    ttdSearchResults.value = [
      {
        name: 'TTD 1',
        url: 'https://raw.githubusercontent.com/makbar666/master-ttd/refs/heads/main/ttd/ttd1.png',
        filename: 'ttd1.png'
      },
      {
        name: 'TTD 2',
        url: 'https://raw.githubusercontent.com/makbar666/master-ttd/refs/heads/main/ttd/ttd2.png',
        filename: 'ttd2.png'
      },
      {
        name: 'TTD 3',
        url: 'https://raw.githubusercontent.com/makbar666/master-ttd/refs/heads/main/ttd/ttd3.png',
        filename: 'ttd3.png'
      }
    ]
  } finally {
    isLoadingTtds.value = false
  }
}

// Handle TTD image loading error
function handleTtdImageError(url: string, event: Event) {
  loadingTtdImages.value.delete(url)
  const img = event.target as HTMLImageElement
  img.style.display = 'none'
}

// Search TTDs based on query
function performTtdSearch() {
  loadingTtdImages.value.clear()
  searchTtds()
}

// Select TTD from modal
function selectTtd(selectedTtdUrl: string) {
  ttdPreview.value = selectedTtdUrl
  ttdUrl.value = ''
  closeTtdModal()
  saveFormData()
}

// Search address using Nominatim OpenStreetMap
async function searchAddress(puskesmasName: string, cityName: string) {
  if (!puskesmasName.trim()) {
    addressSuggestions.value = []
    showAddressSuggestions.value = false
    return
  }

  isLoadingAddress.value = true

  try {
    // Build search query
    const searchQuery = `puskesmas ${puskesmasName} ${cityName}`.trim()
    const encodedQuery = encodeURIComponent(searchQuery)

    // Search with Nominatim with Indonesian language
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodedQuery}&countrycodes=id&limit=5&addressdetails=1&accept-language=id`,
      {
        headers: {
          'Accept-Language': 'id-ID,id;q=0.9,en;q=0.8'
        }
      }
    )

    if (!response.ok) {
      throw new Error('Failed to fetch address suggestions')
    }

    const results = await response.json()

    // Filter and format results with Indonesian address formatting
    const suggestions = results
      .filter(result =>
        result.display_name.toLowerCase().includes('puskesmas') ||
        result.display_name.toLowerCase().includes('puskes') ||
        result.display_name.toLowerCase().includes('health') ||
        result.type === 'clinic' ||
        result.type === 'hospital'
      )
      .map(result => {
        // Create clean Indonesian address from addressdetails if available
        let cleanAddress = ''
        if (result.address) {
          const addr = result.address
          // Build address in Indonesian format: [road], [village/neighbourhood], [district], [city]
          const parts = []
          if (addr.road) parts.push(addr.road)
          if (addr.village || addr.neighbourhood) parts.push(addr.village || addr.neighbourhood)
          if (addr.suburb || addr.city_district) parts.push(addr.suburb || addr.city_district)
          if (addr.city || addr.town || addr.county) parts.push(addr.city || addr.town || addr.county)
          if (addr.state) parts.push(addr.state)

          cleanAddress = parts.length > 0 ? parts.join(', ') : result.display_name.split(',').slice(0, 3).join(',').trim()
        } else {
          cleanAddress = result.display_name.split(',').slice(0, 3).join(',').trim()
        }

        return {
          display_name: result.display_name,
          address: cleanAddress,
          full_address: result.display_name,
          lat: result.lat,
          lon: result.lon
        }
      })

    addressSuggestions.value = suggestions
    showAddressSuggestions.value = suggestions.length > 0

  } catch (error) {
    console.error('Error searching address:', error)
    addressSuggestions.value = []
    showAddressSuggestions.value = false
  } finally {
    isLoadingAddress.value = false
  }
}

// Handle puskesmas name input with address search
function handlePuskesmasNameInputWithSearch(event: Event) {
  handlePuskesmasNameInput(event)

  // Clear previous timeout
  if (addressSearchTimeout.value) {
    clearTimeout(addressSearchTimeout.value)
  }

  // Debounce search - wait 800ms after user stops typing
  addressSearchTimeout.value = setTimeout(() => {
    searchAddress(puskesmasName.value, cityName.value)
  }, 800)
}

// Select address suggestion
function selectAddressSuggestion(suggestion: any) {
  // console.log('Selected address suggestion:', suggestion)
  address.value = suggestion.address
  showAddressSuggestions.value = false
  addressSuggestions.value = []
  saveFormData()
}

// Hide address suggestions when clicking outside
function hideAddressSuggestions() {
  setTimeout(() => {
    showAddressSuggestions.value = false
  }, 200) // Small delay to allow clicking on suggestions
}

// Handle today checkbox change
function handleTodayCheckbox() {
  if (useTodayDate.value) {
    const today = new Date().toISOString().split('T')[0]
    startDate.value = today
    endDate.value = today
    letterDate.value = today
    sickDays.value = 1
  }
  saveFormData()
}

// Stempel generator functions
function openStempelModal() {
  showStempelModal.value = true
  // Load fabric.js if not loaded
  if (!window.fabric) {
    const script = document.createElement('script')
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/fabric.js/4.5.0/fabric.min.js'
    script.onload = () => {
      setTimeout(initializeStempelCanvas, 100)
    }
    document.head.appendChild(script)
  } else {
    setTimeout(initializeStempelCanvas, 100)
  }
}

function closeStempelModal() {
  showStempelModal.value = false
  if (stempelCanvas) {
    stempelCanvas.dispose()
    stempelCanvas = null
  }
}

function initializeStempelCanvas() {
  if (window.fabric && document.getElementById('stempelCanvas')) {
    stempelCanvas = new window.fabric.Canvas('stempelCanvas')
    generateStempel()
  }
}

function generateStempel() {
  if (!stempelCanvas) return
  
  stempelCanvas.clear()

  // Buat lingkaran
  const circle = new window.fabric.Circle({
    radius: 150,
    fill: 'transparent',
    stroke: 'blue',
    strokeWidth: 2,
    left: 200,
    top: 200,
    originX: 'center',
    originY: 'center'
  })

  const innerCircle = new window.fabric.Circle({
    radius: 145,
    fill: 'transparent',
    stroke: 'blue',
    strokeWidth: 1,
    left: 200,
    top: 200,
    originX: 'center',
    originY: 'center'
  })

  const innerCirclelagi = new window.fabric.Circle({
    radius: 100,
    fill: 'transparent',
    stroke: 'blue',
    strokeWidth: 1,
    left: 200,
    top: 200,
    originX: 'center',
    originY: 'center'
  })

  // Fungsi untuk membuat teks melengkung
  function createCurvedText(text, radius, startAngle, endAngle, isTop) {
    const chars = text.split('')
    const angleRange = Math.abs(endAngle - startAngle)
    const charAngle = angleRange / chars.length
    const textObjects = []

    chars.forEach((char, i) => {
      let angle
      if (isTop) {
        angle = startAngle + (i * charAngle)
      } else {
        angle = endAngle - (i * charAngle)
      }
      
      const angleRadians = angle * (Math.PI / 180)
      const x = 200 + radius * Math.cos(angleRadians)
      const y = 200 + radius * Math.sin(angleRadians)

      const charObject = new window.fabric.Text(char, {
        left: x,
        top: y,
        fontSize: 20,
        fill: 'blue',
        originX: 'center',
        originY: 'center',
        angle: angle + (isTop ? 90 : 270)
      })
      textObjects.push(charObject)
    })

    return textObjects
  }

  // Teks atas (melengkung atas)
  const textAtasObjects = createCurvedText(stempelTextAtas.value, 122, -175, 1, true)

  // Teks bawah (melengkung bawah)
  const textBawahObjects = createCurvedText(stempelTextMelengkungBawah.value, 122, 9, 160, false)

  // Teks tengah
  const textTengahObj = new window.fabric.Text(stempelTextTengah.value, {
    left: 200,
    top: 190,
    fontSize: 20,
    fill: 'blue',
    originX: 'center',
    originY: 'center'
  })
  
  const textDuaObj = new window.fabric.Text(stempelTextBawah.value, {
    left: 200,
    top: 210,
    fontSize: 20,
    fill: 'blue',
    originX: 'center',
    originY: 'center'
  })

  // Garis horizontal
  const line = new window.fabric.Line([105, 170, 295, 170], {
    stroke: 'blue',
    strokeWidth: 1
  })
  
  const linebawah = new window.fabric.Line([105, 230, 296, 230], {
    stroke: 'blue',
    strokeWidth: 1
  })

  // Tambahkan semua elemen ke canvas
  stempelCanvas.add(circle)
  stempelCanvas.add(innerCircle)
  stempelCanvas.add(innerCirclelagi)
  stempelCanvas.add(line)
  stempelCanvas.add(linebawah)
  stempelCanvas.add(textTengahObj)
  stempelCanvas.add(textDuaObj)
  
  textAtasObjects.forEach(obj => stempelCanvas.add(obj))
  textBawahObjects.forEach(obj => stempelCanvas.add(obj))

  stempelCanvas.renderAll()
}

function saveStempel() {
  if (!stempelCanvas) return
  
  const dataURL = stempelCanvas.toDataURL('image/png')
  stempelPreview.value = dataURL
  stempelUrl.value = ''
  closeStempelModal()
  saveFormData()
}

// Handle 'Sama seperti surat' checkbox
function handleSameAsLetter() {
  if (useSameAsLetter.value) {
    // Auto-fill dengan data dari form utama
    stempelTextAtas.value = `PEMERINTAH ${cityName.value}`
    stempelTextTengah.value = 'PUSKESMAS'
    stempelTextBawah.value = puskesmasName.value.replace('PUSKESMAS ', '')
    stempelTextMelengkungBawah.value = '★ DINAS KESEHATAN ★'
    generateStempel()
  }
}

// Clear all form data and localStorage
function clearFormData() {
  if (confirm('Apakah Anda yakin ingin menghapus semua data form?')) {
    // Clear localStorage
    localStorage.removeItem(STORAGE_KEY)

    // Reset all form fields to default values
    cityName.value = ''
    puskesmasName.value = ''
    address.value = ''
    phone.value = ''
    patientName.value = ''
    age.value = 0
    patientAddress.value = ''
    occupation.value = ''
    diagnosis.value = ''
    gender.value = 'Laki-laki'
    startDate.value = ''
    endDate.value = ''
    sickDays.value = 0
    letterDate.value = ''
    letterNumber.value = ''
    namaTtd.value = ''
    letterPrefix.value = '77'
    letterMiddle.value = 'PKM-FF'
    letterMonth.value = 'VII'
    letterYear.value = '2025'
    pkmPreview.value = ''
    logoPreview.value = ''
    stempelPreview.value = ''
    ttdPreview.value = ''
    pkmUrl.value = ''
    logoUrl.value = ''
    stempelUrl.value = ''
    ttdUrl.value = ''
    stempelXOffset.value = 0
    stempelYOffset.value = -40
    ttdXOffset.value = 0
    ttdYOffset.value = -130
    useTodayDate.value = false
  }
}

// Watch all form fields and save to localStorage on change
watch([cityName, puskesmasName, address, phone, patientName, age, patientAddress, occupation, diagnosis, gender, startDate, endDate, sickDays, letterDate, letterNumber, namaTtd, letterPrefix, letterMiddle, letterMonth, letterYear, pkmUrl, logoUrl, stempelUrl, ttdUrl, stempelXOffset, stempelYOffset, ttdXOffset, ttdYOffset, useTodayDate], () => {
  saveFormData()
}, { deep: true })

function generate() {
  const pdfData = {
    cityName: processCityName(cityName.value),
    puskesmasName: puskesmasName.value,
    address: address.value,
    phone: phone.value,
    patientName: patientName.value,
    age: age.value,
    patientAddress: patientAddress.value,
    occupation: occupation.value,
    diagnosis: diagnosis.value,
    gender: gender.value,
    startDate: startDate.value,
    endDate: endDate.value,
    sickDays: sickDays.value,
    letterDate: letterDate.value,
    letterNumber: letterNumber.value,
    namaTtd: namaTtd.value,
    // Kirim preview (file/base64) atau URL
    pkmPreview: pkmPreview.value,
    logoPreview: logoPreview.value,
    stempelPreview: stempelPreview.value,
    ttdPreview: ttdPreview.value,
    stempelXOffset: stempelXOffset.value,
    stempelYOffset: stempelYOffset.value,
    ttdXOffset: ttdXOffset.value,
    ttdYOffset: ttdYOffset.value,
  }
  
  generatePDF(pdfData)
}

// Download PDF with custom filename
function downloadPDF() {
  // Create filename: puskesmas-pasien.pdf
  const puskesmasClean = puskesmasName.value.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_')
  const patientClean = patientName.value.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_')
  const filename = `${puskesmasClean}-${patientClean}.pdf`
  
  // Check if required fields are filled
  if (!puskesmasName.value.trim() || !patientName.value.trim()) {
    alert('Mohon isi nama puskesmas dan nama pasien terlebih dahulu')
    return
  }
  
  // Create PDF data for download
  const pdfData = {
    cityName: processCityName(cityName.value),
    puskesmasName: puskesmasName.value,
    address: address.value,
    phone: phone.value,
    patientName: patientName.value,
    age: age.value,
    patientAddress: patientAddress.value,
    occupation: occupation.value,
    diagnosis: diagnosis.value,
    gender: gender.value,
    startDate: startDate.value,
    endDate: endDate.value,
    sickDays: sickDays.value,
    letterDate: letterDate.value,
    letterNumber: letterNumber.value,
    namaTtd: namaTtd.value,
    pkmPreview: pkmPreview.value,
    logoPreview: logoPreview.value,
    stempelPreview: stempelPreview.value,
    ttdPreview: ttdPreview.value,
    stempelXOffset: stempelXOffset.value,
    stempelYOffset: stempelYOffset.value,
    ttdXOffset: ttdXOffset.value,
    ttdYOffset: ttdYOffset.value,
    filename: filename // Pass custom filename for download
  }
  
  // Generate and download PDF
  generatePDF(pdfData)
}
</script>

<template>
  <div class="space-y-10">
    <div class="grid space-y-2">
      <h1 class="font-semibold">Data Faskes</h1>

      <div class="mb-4">
        <label for="cityName" class="block text-gray-700 mb-2">Nama Kota/Kabupaten:</label>
        <input type="text" id="cityName" v-model="cityName" @input="handleCityNameInput"
          class="w-full p-2 border rounded-md" style="text-transform: uppercase" />
      </div>

      <div class="mb-4">
        <label for="puskesmasName" class="block text-gray-700 mb-2">Nama Puskesmas:</label>
        <input type="text" id="puskesmasName" v-model="puskesmasName" @input="handlePuskesmasNameInputWithSearch"
          @blur="hideAddressSuggestions" class="w-full p-2 border rounded-md" style="text-transform: uppercase" />
      </div>

      <div class="mb-4 relative">
        <label for="address" class="block text-gray-700 mb-2">Alamat:</label>
        <input type="text" id="address" v-model="address" class="w-full p-2 border rounded-md" />

        <!-- Loading indicator -->
        <div v-if="isLoadingAddress" class="absolute right-3 top-10 flex items-center">
          <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
          <span class="ml-2 text-sm text-gray-600">Mencari alamat...</span>
        </div>

        <!-- Address suggestions dropdown -->
        <div v-if="showAddressSuggestions && addressSuggestions.length > 0"
          class="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
          <div v-for="(suggestion, index) in addressSuggestions" :key="index"
            @click="selectAddressSuggestion(suggestion)"
            class="p-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0">
            <div class="font-medium text-sm text-gray-900">{{ suggestion.address }}</div>
            <div class="text-xs text-gray-500 mt-1">{{ suggestion.full_address }}</div>
          </div>
        </div>

        <!-- No results message -->
        <div
          v-if="showAddressSuggestions && addressSuggestions.length === 0 && !isLoadingAddress && puskesmasName.trim()"
          class="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-3">
          <div class="text-sm text-gray-500 text-center">
            Tidak ada alamat yang ditemukan untuk "{{ puskesmasName }}"
          </div>
        </div>
      </div>

      <div class="mb-4">
        <label for="phone" class="block text-gray-700 mb-2">No Telp:</label>
        <div class="flex gap-2">
          <input type="tel" id="phone" v-model="phone" class="flex-1 p-2 border rounded-md"
            placeholder="0812-1234-5678" />
          <button @click="generateRandomPhone"
            class="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600">Random</button>
        </div>
      </div>
    </div>
    <div class="grid space-y-2">
      <h1 class="font-semibold">Data Pasien</h1>

      <div class="mb-4">
        <label for="patientName" class="block text-gray-700 mb-2">Nama:</label>
        <input type="text" id="patientName" v-model="patientName" class="w-full p-2 border rounded-md" />
      </div>

      <div class="mb-4">
        <label for="age" class="block text-gray-700 mb-2">Umur:</label>
        <input type="number" id="age" v-model="age" class="w-full p-2 border rounded-md" />
      </div>

      <div class="mb-4">
        <label for="patientAddress" class="block text-gray-700 mb-2">Alamat:</label>
        <input type="text" id="patientAddress" v-model="patientAddress" class="w-full p-2 border rounded-md" />
      </div>

      <div class="mb-4">
        <label for="occupation" class="block text-gray-700 mb-2">Pekerjaan:</label>
        <input type="text" id="occupation" v-model="occupation" class="w-full p-2 border rounded-md" />
      </div>

      <div class="mb-4">
        <label for="diagnosis" class="block text-gray-700 mb-2">Diagnosa:</label>
        <input type="text" id="diagnosis" v-model="diagnosis" class="w-full p-2 border rounded-md" />
      </div>

      <div class="mb-4">
        <label for="gender" class="block text-gray-700 mb-2">Jenis Kelamin:</label>
        <select id="gender" v-model="gender" class="w-full p-2 border rounded-md">
          <option value="Laki-laki">Laki-laki</option>
          <option value="Perempuan">Perempuan</option>
        </select>
      </div>

      <div class="mb-4">
        <label class="flex items-center">
          <input type="checkbox" v-model="useTodayDate" @change="handleTodayCheckbox" class="mr-2" />
          <span class="text-gray-700">Gunakan tanggal hari ini (semua tanggal = hari ini, jumlah hari = 1)</span>
        </label>
      </div>

      <div class="mb-4">
        <label for="startDate" class="block text-gray-700 mb-2">Tanggal Mulai:</label>
        <input type="date" id="startDate" v-model="startDate" class="w-full p-2 border rounded-md" />
      </div>

      <div class="mb-4">
        <label for="endDate" class="block text-gray-700 mb-2">Tanggal Selesai:</label>
        <input type="date" id="endDate" v-model="endDate" class="w-full p-2 border rounded-md" />
      </div>

      <div class="mb-4">
        <label for="sickDays" class="block text-gray-700 mb-2">Jumlah Hari izin:</label>
        <input type="number" id="sickDays" v-model="sickDays" class="w-full p-2 border rounded-md" />
      </div>

      <div class="mb-4">
        <label for="letterDate" class="block text-gray-700 mb-2">Tanggal Surat:</label>
        <input type="date" id="letterDate" v-model="letterDate" class="w-full p-2 border rounded-md" />
      </div>

      <div class="flex gap-2 mb-2">
        <input type="text" v-model="letterPrefix" placeholder="77" class="w-20 p-2 border rounded-md" />
        <input type="text" v-model="letterMiddle" placeholder="PKM-FF" class="flex-1 p-2 border rounded-md" />
        <input type="text" v-model="letterMonth" placeholder="VII" class="w-20 p-2 border rounded-md" />
        <input type="text" v-model="letterYear" placeholder="2025" class="w-24 p-2 border rounded-md" />
        <button @click="generateRandomLetterNumber" class="bg-blue-500 text-white px-4 py-2 rounded-md 
           hover:bg-blue-600">Random</button>
      </div>
      <input type="text" id="letterNumber" v-model="letterNumber" class="w-full p-2 border rounded-md" readonly />

      <div class="mb-4">
        <label for="namaTtd" class="block text-gray-700 mb-2">Nama Yang TTD Surat:</label>
        <select id="namaTtd" v-model="namaTtd" class="w-full p-2 border rounded-md">
          <option value="">-- Pilih Nama Yang TTD --</option>
          <option v-for="ttd in ttdNames" :key="ttd.id" :value="ttd.name">
            {{ ttd.name }} - {{ ttd.position }}
          </option>
        </select>
      </div>
    </div>
    <div class="grid space-y-2">
      <div class="grid space-y-2">
        <h1 class="font-semibold">Upload / Link Gambar</h1>

        <!-- Logo Puskesmas -->
        <div class="mb-4">
          <label>Logo Puskesmas:</label>
          <input type="file" accept="image/*" class="w-full p-2 border rounded-md"
            @change="handleImageUpload($event, 'pkmPreview')" />
          <input type="text" v-model="pkmUrl" placeholder="Atau masukkan URL gambar"
            class="mt-2 p-2 border w-full rounded" />
          <button @click="loadImageFromUrl('pkmPreview')" class="bg-blue-500 text-white px-4 py-1 rounded mt-1">Load
            URL</button>
          <img :src="pkmPreview" class="mt-2 h-20" />
        </div>

        <!-- Logo Kota -->
        <div class="mb-4">
          <label>Logo Kota:</label>
          <input type="file" accept="image/*" class="w-full p-2 border rounded-md"
            @change="handleImageUpload($event, 'logoPreview')" />
          <div class="flex gap-2 mt-2">
            <input type="text" v-model="logoUrl" placeholder="Atau masukkan URL gambar"
              class="flex-1 p-2 border rounded" />
            <button @click="loadImageFromUrl('logoPreview')" class="bg-blue-500 text-white px-4 py-2 rounded">Load
              URL</button>
            <button @click="openLogoSearch"
              class="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">Search</button>
          </div>
          <img :src="logoPreview" class="mt-2 h-20" />
        </div>

        <!-- Stempel -->
        <div class="mb-4">
          <label>Stempel:</label>
          <input type="file" accept="image/*" class="w-full p-2 border rounded-md"
            @change="handleImageUpload($event, 'stempelPreview')" />
          <div class="flex gap-2 mt-2">
            <input type="text" v-model="stempelUrl" placeholder="Atau masukkan URL gambar"
              class="flex-1 p-2 border rounded" />
            <button @click="loadImageFromUrl('stempelPreview')" class="bg-blue-500 text-white px-4 py-2 rounded">Load
              URL</button>
            <button @click="openStempelModal" class="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600">Create
              Stempel</button>
          </div>
          <img :src="stempelPreview" class="mt-2 h-20" />
        </div>

        <!-- TTD -->
        <div class="mb-4">
          <label>Tanda Tangan:</label>
          <input type="file" accept="image/*" class="w-full p-2 border rounded-md"
            @change="handleImageUpload($event, 'ttdPreview')" />
          <div class="flex gap-2 mt-2">
            <input type="text" v-model="ttdUrl" placeholder="Atau masukkan URL gambar"
              class="flex-1 p-2 border rounded" />
            <button @click="loadImageFromUrl('ttdPreview')" class="bg-blue-500 text-white px-4 py-2 rounded">Load
              URL</button>
            <button @click="openTtdSearch" class="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600">Search
              TTD</button>
          </div>
          <img :src="ttdPreview" class="mt-2 h-20" />
        </div>

        <!-- Offset controls tetap sama -->
        <button @click="resetOffset" class="bg-green-500 text-white px-6 py-2 rounded-md hover:bg-green-600">Reset
          Offset</button>
      </div>

      <div class="mb-4">
        <label for="stempelXOffset" class="block text-gray-700 mb-2">Offset Horizontal Stempel (px, -50 hingga
          50):</label>
        <input type="number" id="stempelXOffset" v-model="stempelXOffset" class="w-full p-2 border rounded-md" min="-50"
          max="50" />
      </div>
      <div class="mb-4">
        <label for="stempelYOffset" class="block text-gray-700 mb-2">Offset Vertikal Stempel (px, -50 hingga
          50):</label>
        <input type="number" id="stempelYOffset" v-model="stempelYOffset" class="w-full p-2 border rounded-md" min="-50"
          max="50" />
      </div>
      <div class="mb-4">
        <label for="ttdXOffset" class="block text-gray-700 mb-2">Offset Horizontal (Kiri Kanan) TTD (px, -50 hingga
          50):</label>
        <input type="number" id="ttdXOffset" v-model="ttdXOffset" class="w-full p-2 border rounded-md" min="-50"
          max="50" />
      </div>
      <div class="mb-4">
        <label for="ttdYOffset" class="block text-gray-700 mb-2">Offset Vertikal (Atas Bawah) TTD (px, -50 hingga
          140):</label>
        <input type="number" id="ttdYOffset" v-model="ttdYOffset" class="w-full p-2 border rounded-md" min="-50"
          max="140" />
      </div>
    </div>
    <div class="flex gap-4">
      <button @click="generate" class="bg-green-500 text-white px-6 py-2 rounded-md hover:bg-green-600">
        Generate PDF
      </button>
      <button @click="downloadPDF" class="bg-blue-500 text-white px-6 py-2 rounded-md hover:bg-blue-600">
        📥 Download PDF
      </button>
      <button @click="clearFormData" class="bg-red-500 text-white px-6 py-2 rounded-md hover:bg-red-600">
        Reset/Clear Data
      </button>
    </div>

    <!-- Logo Search Modal -->
    <div v-if="showLogoModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-lg max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-bold">Pilih Logo Daerah</h2>
          <button @click="closeLogoModal" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        </div>

        <!-- Search Input -->
        <div class="mb-4">
          <div class="flex gap-2">
            <input type="text" v-model="searchQuery" @keyup.enter="performSearch"
              placeholder="Cari nama daerah (min 2 karakter)..." class="flex-1 p-2 border rounded-md" />
            <button @click="performSearch" class="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600"
              :disabled="isLoadingLogos">
              {{ isLoadingLogos ? 'Searching...' : 'Search' }}
            </button>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="isLoadingLogos" class="flex flex-col items-center justify-center py-12">
          <!-- Spinner -->
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
          <p class="text-gray-600 font-medium">Mencari logo...</p>
          <p class="text-gray-400 text-sm mt-1">Mohon tunggu sebentar</p>
        </div>

        <!-- Logo Grid -->
        <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div v-for="logo in logoSearchResults" :key="logo.name"
            class="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer transition-colors"
            @click="selectLogo(logo.url)">
            <div class="relative w-full h-20 mb-2 flex items-center justify-center">
              <!-- Image Loading Spinner -->
              <div v-if="loadingImages.has(logo.url)"
                class="absolute inset-0 flex items-center justify-center bg-gray-50">
                <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
              </div>

              <img :src="logo.url" :alt="logo.name" class="w-full h-20 object-contain"
                @load="loadingImages.delete(logo.url)" @error="handleImageError(logo.url, $event)"
                @loadstart="loadingImages.add(logo.url)" />
            </div>
            <p class="text-sm text-center font-medium">{{ logo.name }}</p>
            <p class="text-xs text-center text-gray-500">{{ logo.filename }}</p>
          </div>
        </div>

        <!-- No Results -->
        <div v-if="!isLoadingLogos && logoSearchResults.length === 0 && searchQuery.trim()"
          class="text-center py-8 text-gray-500">
          <p>Tidak ada logo yang ditemukan untuk "{{ searchQuery }}"</p>
        </div>

        <!-- Initial State -->
        <div v-if="!isLoadingLogos && logoSearchResults.length === 0 && !searchQuery.trim()"
          class="text-center py-8 text-gray-500">
          <p>Masukkan nama daerah dan tekan Search untuk mencari logo</p>
        </div>
      </div>
    </div>

    <!-- TTD Search Modal -->
    <div v-if="showTtdModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-lg max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-bold">Pilih Tanda Tangan</h2>
          <button @click="closeTtdModal" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        </div>

        <!-- Search Input -->
        <div class="mb-4">
          <div class="flex gap-2">
            <input type="text" v-model="ttdSearchQuery" @keyup.enter="performTtdSearch"
              placeholder="Cari tanda tangan..." class="flex-1 p-2 border rounded-md" />
            <button @click="performTtdSearch" class="bg-purple-500 text-white px-4 py-2 rounded-md hover:bg-purple-600"
              :disabled="isLoadingTtds">
              {{ isLoadingTtds ? 'Searching...' : 'Search' }}
            </button>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="isLoadingTtds" class="flex flex-col items-center justify-center py-12">
          <!-- Spinner -->
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mb-4"></div>
          <p class="text-gray-600 font-medium">Mencari tanda tangan...</p>
          <p class="text-gray-400 text-sm mt-1">Mohon tunggu sebentar</p>
        </div>

        <!-- TTD Grid -->
        <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div v-for="ttd in ttdSearchResults" :key="ttd.name"
            class="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer transition-colors" @click="selectTtd(ttd.url)">
            <div class="relative w-full h-20 mb-2 flex items-center justify-center">
              <!-- Image Loading Spinner -->
              <div v-if="loadingTtdImages.has(ttd.url)"
                class="absolute inset-0 flex items-center justify-center bg-gray-50">
                <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-500"></div>
              </div>

              <img :src="ttd.url" :alt="ttd.name" class="w-full h-20 object-contain"
                @load="loadingTtdImages.delete(ttd.url)" @error="handleTtdImageError(ttd.url, $event)"
                @loadstart="loadingTtdImages.add(ttd.url)" />
            </div>
            <p class="text-sm text-center font-medium">{{ ttd.name }}</p>
            <p class="text-xs text-center text-gray-500">{{ ttd.filename }}</p>
          </div>
        </div>

        <!-- No Results -->
        <div v-if="!isLoadingTtds && ttdSearchResults.length === 0 && ttdSearchQuery.trim()"
          class="text-center py-8 text-gray-500">
          <p>Tidak ada tanda tangan yang ditemukan untuk "{{ ttdSearchQuery }}"</p>
        </div>

        <!-- Initial State -->
        <div v-if="!isLoadingTtds && ttdSearchResults.length === 0 && !ttdSearchQuery.trim()"
          class="text-center py-8 text-gray-500">
          <p>Tidak ada tanda tangan yang tersedia</p>
        </div>
      </div>
    </div>

    <!-- Stempel Generator Modal -->
    <div v-if="showStempelModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-bold">Generator Stempel</h2>
          <button @click="closeStempelModal" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Form Input -->
          <div class="space-y-4">
            <!-- Checkbox Sama seperti surat -->
            <div class="mb-4">
              <label class="flex items-center">
                <input type="checkbox" v-model="useSameAsLetter" @change="handleSameAsLetter" class="mr-2" />
                <span class="text-gray-700">Sama seperti surat (auto-fill nama kota & puskesmas)</span>
              </label>
            </div>

            <div class="input-group">
              <label class="block text-gray-700 mb-2">Teks Atas:</label>
              <input type="text" v-model="stempelTextAtas" @input="generateStempel"
                placeholder="Masukkan teks atas" class="w-full p-2 border rounded-md" />
            </div>

            <div class="input-group">
              <label class="block text-gray-700 mb-2">Teks Tengah:</label>
              <input type="text" v-model="stempelTextTengah" @input="generateStempel"
                placeholder="Masukkan teks tengah" class="w-full p-2 border rounded-md" />
            </div>

            <div class="input-group">
              <label class="block text-gray-700 mb-2">Teks Bawah:</label>
              <input type="text" v-model="stempelTextBawah" @input="generateStempel"
                placeholder="Masukkan teks bawah" class="w-full p-2 border rounded-md" />
            </div>

            <div class="input-group">
              <label class="block text-gray-700 mb-2">Teks Melengkung Bawah:</label>
              <input type="text" v-model="stempelTextMelengkungBawah" @input="generateStempel"
                placeholder="Contoh: DINAS KESEHATAN" class="w-full p-2 border rounded-md" />
            </div>

            <div class="flex gap-2">
              <button @click="saveStempel" 
                class="bg-green-500 text-white px-6 py-2 rounded-md hover:bg-green-600">
                Simpan Stempel
              </button>
              <button @click="closeStempelModal" 
                class="bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600">
                Batal
              </button>
            </div>
          </div>

          <!-- Canvas Preview -->
          <div class="flex flex-col items-center">
            <h3 class="text-lg font-semibold mb-4">Preview Stempel</h3>
            <canvas id="stempelCanvas" width="400" height="400" class="border border-gray-300 rounded-md"></canvas>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
