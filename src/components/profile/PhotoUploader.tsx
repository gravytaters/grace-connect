import { useState, useRef } from 'react'
import { supabase } from '../../lib/supabase'
import { useAppStore } from '../../store/useAppStore'
import toast from 'react-hot-toast'
import { Spinner } from '../ui/Spinner'

interface PhotoUploaderProps {
  photoUrls: string[]
  onChange: (urls: string[]) => void
}

export function PhotoUploader({ photoUrls, onChange }: PhotoUploaderProps) {
  const { currentUser } = useAppStore()
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !currentUser) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Photo must be under 5MB')
      return
    }

    setUploading(true)
    const ext = file.name.split('.').pop()
    const path = `${currentUser.id}/${Date.now()}.${ext}`

    const { error } = await supabase.storage
      .from('profile-photos')
      .upload(path, file, { upsert: false })

    if (error) {
      toast.error('Upload failed')
      setUploading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('profile-photos')
      .getPublicUrl(path)

    onChange([...photoUrls, publicUrl])
    setUploading(false)
    e.target.value = ''
  }

  async function removePhoto(url: string) {
    onChange(photoUrls.filter(u => u !== url))
    // Optionally delete from storage
    const path = url.split('/profile-photos/')[1]
    if (path) {
      await supabase.storage.from('profile-photos').remove([path])
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        {photoUrls.map(url => (
          <div key={url} className="relative aspect-square rounded-xl overflow-hidden bg-stone-100">
            <img src={url} alt="profile" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => removePhoto(url)}
              className="absolute top-1 right-1 bg-black/50 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-black/70"
            >
              ×
            </button>
          </div>
        ))}
        {photoUrls.length < 6 && (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="aspect-square rounded-xl border-2 border-dashed border-stone-300 flex flex-col items-center justify-center text-stone-400 hover:border-terracotta-400 hover:text-terracotta-500 transition-colors"
          >
            {uploading ? <Spinner size="sm" /> : (
              <>
                <span className="text-2xl">+</span>
                <span className="text-xs mt-1">Add photo</span>
              </>
            )}
          </button>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFile}
      />
      <p className="text-xs text-stone-400">Add up to 6 photos. First photo is your main profile photo.</p>
    </div>
  )
}
