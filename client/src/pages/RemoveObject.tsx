import { Scissors, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { api, type Generation } from '../api'
import toast from 'react-hot-toast';
import { useAuth } from '@clerk/react';




const RemoveObject = () => {
  const [input, setInput] = useState<File | null>(null)
  const [object, setObject] = useState('')
  const [loading, setLoading] = useState(false)
  const [content, setContent] = useState('')

  const { getToken } = useAuth()

  const onSubmitHandler = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!input) return toast.error('Choose a file')
    if (input.size > 4 * 1024 * 1024) return toast.error('Choose a file up to 4 MB')

    if (!object.trim() || /\s/.test(object.trim())) {
      return toast("Please enter only one object name")
    }

    try {
      setLoading(true)
      const formData = new FormData()
      formData.append('image', input)
      formData.append('object', object)


      const { data } = await api.post<Generation>('/api/ai/remove-image-object', formData,
        { headers: { Authorization: `Bearer ${await getToken()}` } }
      )

      if (data.success) {
        setContent(data.content)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Request failed')

    }
    setLoading(false)
  }
  return (
    <div className='h-full overflow-y-scroll p-6 flex flex-col md:flex-row gap-6 text-slate-700'>

      {/* LEFT */}

      <form
        onSubmit={onSubmitHandler}
        className='w-full md:w-1/2 p-4 bg-white rounded-lg border border-gray-200'
      >
        <div className='flex items-center gap-3'>
          <Sparkles className='w-6 text-[#6a03d8]' />
          <h1 className='text-xl font-semibold'>Object Removal</h1>
        </div>

        <p className='mt-6 text-sm font-medium'>Upload images</p>

        <input
          onChange={(e) => setInput(e.target.files?.[0] ?? null)}
          type="file"
          accept='image/*'
          className='w-full p-2 px-3 mt-2 outline-none text-sm rounded-md border border-gray-300 text-gray-600'
          required
        />

        <p className='mt-6 text-sm font-medium'>Describe object name to remove</p>

        <textarea
          onChange={(e) => setObject(e.target.value)}
          value={object}
          rows={4}
          className='w-full p-2 px-3 mt-2 outline-none text-sm rounded-md border border-gray-300'
          placeholder='e.g., watch or spoon, only single object name'
          required
        />


        <button disabled={loading}
          type="submit"
          className='w-full flex justify-center items-center gap-2 bg-gradient-to-r from-[#C341F6] to-[#8E37EB]
           text-white px-4 py-2 mt-6 text-sm rounded-lg cursor-pointer'
        >

          {
            loading ? <span className='w-4 h-4 my-1 rounded-full border-2 border-t-transparent animate-spin'></span>
              : <Scissors className='w-5' />

          }
          Remove object
        </button>
      </form>

      {/* RIGHT */}
      <div
        className='w-full md:w-1/2 p-4 bg-white rounded-lg flex flex-col border border-gray-200 min-h-[400px]'
      >
        <div className='flex items-center gap-3'>
          <Scissors className='w-5 h-5 text-[#8E37EB]' />
          <h1 className='text-xl font-semibold'>Processed Image</h1>
        </div>

        {
          !content ? (
            <div className='flex-1 flex justify-center items-center'>
              <div className='text-sm flex flex-col items-center gap-5 text-gray-400'>
                <Scissors className='w-9 h-9' />
                <p>Upload an image and click "Remove Object" to get Started</p>
              </div>
            </div>

          ) : (
            <img src={content} alt="image" className='mt-3 w-full h-full' />

          )
        }


      </div>

    </div>
  )
}

export default RemoveObject
