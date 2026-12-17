import toast from 'react-hot-toast'
import { useEffect, useState } from 'react'
import { api, type Creation, type CreationList } from '../api'


const Community = () => {

  const [creations, setCreations] = useState<Creation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    api.get<CreationList>('/api/user/get-published-creations', { signal: controller.signal })
      .then(({ data }) => {
        if (data.success) setCreations(data.message)
      })
      .catch(() => {
        if (!controller.signal.aborted) toast.error('Could not load community creations')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        Loading...
      </div>
    )
  }

  return (

    <div className="p-6 md:p-10">

      <h1 className="text-3xl font-bold mb-8">
        Community Creations
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

        {creations.map((creation) => (

          <div
            key={creation.id}
            className="bg-white rounded-2xl overflow-hidden shadow-md"
          >

            <img
              src={creation.content}
              alt="generated"
              className="w-full h-64 object-cover"
            />

            <div className="p-4">

              <p className="text-gray-700">
                {creation.prompt}
              </p>

            </div>

          </div>

        ))}

      </div>

    </div>
  )
}

export default Community
