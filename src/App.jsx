import { useRef, useState } from 'react'
import './App.css'
import { Compressor } from './utils/Compressor.js'
import { Decompressor } from './utils/Decompressor.js'

function App() {
  const fileInputRef = useRef(null)
  const [status, setStatus] = useState("")
  const [outputContent, setOutputContent] = useState("")
  const [fileName, setFileName] = useState("")

  const handleFileUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setFileName(file.name)
    setStatus("Processing...")
    setOutputContent("")

    const buffer = await file.arrayBuffer()

    try {
      if (file.name.endsWith('.txt')) {
        const reader = new FileReader()
        reader.onload = () => {
          const content = reader.result
          const cmp = new Compressor(file.name.replace(/\.[^/.]+$/, ''), content)
          cmp.createHuffmanBin()

          // Use cmp.stats to display compression info
          const { originalSize, compressedSize } = cmp.stats
          const reduction = ((originalSize - compressedSize) / originalSize * 100).toFixed(2)

          setStatus(
            `File compressed successfully ✅
Original size: ${originalSize} bits
Compressed size: ${compressedSize} bits
Approximate reduction: ${reduction}%`
          )
        }
        reader.readAsText(file)
      } else if (file.name.endsWith('.bin')) {
        const dec = new Decompressor(buffer)
        const original = dec.decode()
        setOutputContent(original)
        setStatus("File decompressed successfully ✅")
      } else {
        setStatus("Unsupported file type")
      }
    } catch (err) {
      console.error(err)
      setStatus("Error processing file")
    }
    fileInputRef.current.value = null
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-xl text-center">
        <h1 className="text-3xl font-extrabold mb-6 text-gray-800">Huffman File Compressor / Decompressor</h1>

        <input
          type="file"
          ref={fileInputRef}
          accept=".txt,.bin"
          onChange={handleFileUpload}
          className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4
                     file:rounded-full file:border-0 file:text-sm file:font-semibold
                     file:bg-blue-500 file:text-white hover:file:bg-blue-600 mb-4 cursor-pointer"
        />

        {fileName && (
          <div className="mb-2 text-gray-700 font-medium truncate">{fileName}</div>
        )}

        {status && (
          <div className={`mb-4 text-sm ${status.includes("success") ? "text-green-600" : "text-red-600"} whitespace-pre-line`}>
            {status}
          </div>
        )}

        {outputContent && (
          <div className="bg-gray-100 p-4 rounded-lg text-left text-gray-800 text-sm max-h-64 overflow-auto whitespace-pre-wrap mb-4">
            {outputContent}
          </div>
        )}

        <p className="text-gray-500 text-sm">
          Upload a <span className="font-medium">.txt</span> file to compress, or a <span className="font-medium">.bin</span> file to decompress.
        </p>
      </div>
    </div>
  )
}

export default App
