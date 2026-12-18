import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Image as ImageIcon, Plus, User } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { useAuthFlow } from '../../context/AuthFlowContext'
import { AuthTextInput } from '../../components/auth/AuthPrimitives'

const DEFAULT_USERNAME_SUGGESTIONS = ['aanya.kapoor', 'aanya_k', 'itsaanya']
const MAX_PHOTO_BYTES = 5 * 1024 * 1024

type PhotoModalState = 'closed' | 'crop' | 'upload_failed'

export function AuthProfilePage() {
  const navigate = useNavigate()
  const {
    identifier,
    profile,
    updateProfile,
    claimUsername,
    isUsernameTaken,
    advanceOnboardingStep,
  } = useAuthFlow()

  const [firstName, setFirstName] = useState(profile.firstName)
  const [lastName, setLastName] = useState(profile.lastName)
  const [username, setUsername] = useState(profile.username)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatarUrl)

  const [pendingPhotoUrl, setPendingPhotoUrl] = useState<string | null>(null)
  const [cropZoom, setCropZoom] = useState(1.15)
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 })
  const [photoModal, setPhotoModal] = useState<PhotoModalState>('closed')

  const [photoError, setPhotoError] = useState('')
  const [usernameTaken, setUsernameTaken] = useState(false)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const cropImgRef = useRef<HTMLImageElement | null>(null)
  const cropContainerRef = useRef<HTMLDivElement | null>(null)
  const dragStateRef = useRef<{
    dragging: boolean
    startX: number
    startY: number
    origX: number
    origY: number
  }>({ dragging: false, startX: 0, startY: 0, origX: 0, origY: 0 })

  const cleanedUsername = username
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
  const previewSlug = cleanedUsername || 'username'

  const hasTextFields =
    firstName.trim().length > 0 && lastName.trim().length > 0 && cleanedUsername.length > 0

  const openFilePicker = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg']
    if (!validTypes.includes(file.type)) {
      setAvatarUrl(null)
      setPhotoError('Unsupported file type. Please use a PNG or JPG under 5MB.')
      return
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setAvatarUrl(null)
      setPhotoError('This file is too large. Please use a PNG or JPG under 5MB.')
      return
    }

    if (file.name.toLowerCase().includes('fail')) {
      setPhotoModal('upload_failed')
      return
    }

    const reader = new FileReader()
    reader.addEventListener(
      'load',
      () => {
        if (typeof reader.result === 'string') {
          setPendingPhotoUrl(reader.result)
          setCropZoom(1.15)
          setCropOffset({ x: 0, y: 0 })
          setPhotoError('')
          setPhotoModal('crop')
        }
      },
      { once: true },
    )
    reader.readAsDataURL(file)
  }

  const handleCropPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: cropOffset.x,
      origY: cropOffset.y,
    }
  }

  const handleCropPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.dragging) return
    const dx = e.clientX - dragStateRef.current.startX
    const dy = e.clientY - dragStateRef.current.startY
    const maxPan = 120 * cropZoom
    setCropOffset({
      x: Math.max(-maxPan, Math.min(maxPan, dragStateRef.current.origX + dx)),
      y: Math.max(-maxPan, Math.min(maxPan, dragStateRef.current.origY + dy)),
    })
  }

  const handleCropPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current.dragging) {
      dragStateRef.current.dragging = false
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    }
  }

  const handleSavePhoto = () => {
    if (!pendingPhotoUrl) {
      setPhotoModal('closed')
      return
    }

    const img = cropImgRef.current
    const container = cropContainerRef.current
    if (img && img.naturalWidth > 0 && img.naturalHeight > 0 && container) {
      const containerSize = container.clientWidth || 260
      const cropDiameter = containerSize * 0.74
      const outputSize = 300

      const canvas = document.createElement('canvas')
      canvas.width = outputSize
      canvas.height = outputSize
      const ctx = canvas.getContext('2d')

      if (ctx) {
        const baseScale = Math.max(
          containerSize / img.naturalWidth,
          containerSize / img.naturalHeight,
        )
        const totalScale = baseScale * cropZoom
        const drawnW = img.naturalWidth * totalScale
        const drawnH = img.naturalHeight * totalScale

        // Image top-left in container coordinates (with pan offset)
        const imgLeft = (containerSize - drawnW) / 2 + cropOffset.x
        const imgTop = (containerSize - drawnH) / 2 + cropOffset.y

        // Crop circle top-left in container coordinates
        const cropLeft = (containerSize - cropDiameter) / 2
        const cropTop = (containerSize - cropDiameter) / 2

        const outRatio = outputSize / cropDiameter
        ctx.drawImage(
          img,
          (imgLeft - cropLeft) * outRatio,
          (imgTop - cropTop) * outRatio,
          drawnW * outRatio,
          drawnH * outRatio,
        )

        setAvatarUrl(canvas.toDataURL('image/png'))
        setPhotoError('')
        setPhotoModal('closed')
        return
      }
    }

    setAvatarUrl(pendingPhotoUrl)
    setPhotoError('')
    setPhotoModal('closed')
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!hasTextFields) return

    if (!avatarUrl) {
      if (!photoError) {
        setPhotoError('A profile photo is required')
      }
      return
    }

    if (isUsernameTaken(cleanedUsername)) {
      setUsernameTaken(true)
      return
    }

    const profilePatch = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: cleanedUsername,
      avatarUrl,
    }
    claimUsername(cleanedUsername)
    updateProfile(profilePatch)
    advanceOnboardingStep(identifier, 'website-preview', profilePatch)
    navigate('/auth/website-preview')
  }

  const suggestions = (() => {
    const base = cleanedUsername
    const candidates =
      !base || base === 'taken' || base === 'admin'
        ? DEFAULT_USERNAME_SUGGESTIONS
        : [`${base}.creator`, `${base}_1`, `its${base}`, `${base}_official`]
    return candidates.filter((s) => !isUsernameTaken(s)).slice(0, 3)
  })()

  const selectSuggestion = (suggestion: string) => {
    setUsername(suggestion)
    setUsernameTaken(false)
  }

  const buttonStyleClass = !hasTextFields
    ? 'bg-[var(--action-disabled-bg)] text-[var(--action-disabled-text)] opacity-100 cursor-not-allowed hover:bg-[var(--action-disabled-bg)]'
    : photoError
      ? 'bg-[var(--action-muted-slate)] text-white hover:bg-[var(--action-muted-slate)]/95 cursor-pointer'
      : avatarUrl && !usernameTaken
        ? 'bg-[var(--action-brand-purple)] text-white hover:bg-[var(--action-brand-purple-hover)] cursor-pointer'
        : 'bg-[var(--action-primary)] text-white hover:bg-[var(--action-primary-hover)] cursor-pointer'

  return (
    <>
      <div className="px-6 sm:px-7 pt-7 pb-7">
        <div className="text-center">
          <h1 className="text-[20px] leading-[26px] font-bold tracking-[-0.02em] text-[var(--text-primary)]">
            Complete your profile
          </h1>
          <p className="mt-1 text-[12.5px] leading-5 text-[var(--text-secondary)]">
            This is how fans will see you.
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Avatar uploader */}
        <div className="mt-5 flex flex-col items-center">
          <button
            type="button"
            onClick={openFilePicker}
            aria-label={avatarUrl ? 'Replace profile photo' : 'Upload profile photo'}
            className={`relative w-[76px] h-[76px] rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              photoError
                ? 'border-[1.5px] border-[var(--status-error-border)] bg-[#DAD9DE]'
                : 'bg-[#DAD9DE] hover:bg-[#CFCED4]'
            }`}
          >
            <Avatar className="w-full h-full">
              {avatarUrl && (
                <AvatarImage src={avatarUrl} alt="Creator avatar" className="object-cover" />
              )}
              <AvatarFallback className="bg-transparent">
                <User className="w-8 h-8 text-[#5D5A68]" strokeWidth={1.7} />
              </AvatarFallback>
            </Avatar>
            {!avatarUrl && (
              <span className="absolute bottom-0 right-0 w-[22px] h-[22px] rounded-full bg-[#2E2B3B] text-white flex items-center justify-center">
                <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
              </span>
            )}
          </button>

          {avatarUrl && !photoError && (
            <Button
              type="button"
              variant="link"
              onClick={openFilePicker}
              className="mt-2 h-auto p-0 text-[12.5px] font-medium text-[#5D596A] underline underline-offset-2 hover:text-[var(--text-primary)] cursor-pointer"
            >
              Replace Photo
            </Button>
          )}

          {photoError && (
            <div className="mt-3 flex items-center justify-center gap-1.5 text-[12px] leading-4 text-center">
              <AlertTriangle
                className="w-[14px] h-[14px] text-[#353241] shrink-0"
                strokeWidth={1.8}
              />
              <span className="text-[var(--status-error)]">{photoError}</span>
            </div>
          )}
        </div>

        {/* Form Fields */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label
                htmlFor="profile-first-name"
                className="block text-[12px] leading-4 font-medium text-[#4F4C5B] mb-1.5"
              >
                First Name
              </Label>
              <AuthTextInput
                autoFocus
                id="profile-first-name"
                placeholder="First name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="h-[44px]"
              />
            </div>

            <div>
              <Label
                htmlFor="profile-last-name"
                className="block text-[12px] leading-4 font-medium text-[#4F4C5B] mb-1.5"
              >
                Last Name
              </Label>
              <AuthTextInput
                id="profile-last-name"
                placeholder="Last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="h-[44px]"
              />
            </div>
          </div>

          <div>
            <Label
              htmlFor="profile-username"
              className="block text-[12px] leading-4 font-medium text-[#4F4C5B] mb-1.5"
            >
              Username
            </Label>
            <AuthTextInput
              id="profile-username"
              placeholder="Choose a username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value)
                if (usernameTaken) setUsernameTaken(false)
              }}
              error={usernameTaken ? 'This username is already taken.' : undefined}
              className="h-[44px]"
            />

            {usernameTaken && (
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[12px]">
                <span className="text-[#7A7687]">Try:</span>
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => selectSuggestion(s)}
                    className="px-2.5 py-1 rounded-full bg-[#F0EFF3] text-[var(--text-primary)] font-medium hover:bg-[#E4E3E8] transition-colors cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <p className="mt-4 text-center text-[12px] leading-4 text-[#7A7687]">
              creators.app/{previewSlug}
            </p>
          </div>

          <div className="pt-1">
            <Button
              type="submit"
              disabled={!hasTextFields || Boolean(photoError)}
              className={`w-full h-[42px] rounded-[8px] text-[14.5px] leading-6 font-medium shadow-none transition-colors ${buttonStyleClass}`}
            >
              Continue
            </Button>
          </div>
        </form>
      </div>

      {/* Crop Photo (After Upload) shadcn Dialog */}
      <Dialog
        open={photoModal === 'crop' && Boolean(pendingPhotoUrl)}
        onOpenChange={(open) => {
          if (!open) setPhotoModal('closed')
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-w-[400px] max-h-[calc(100vh-32px)] overflow-y-auto rounded-[20px] border-[#E6E5EB] px-6 pt-6 pb-6 gap-0"
        >
          <DialogHeader className="text-center sm:text-center space-y-1.5">
            <DialogTitle className="text-[20px] leading-6 font-bold text-[var(--text-primary)]">
              Crop your photo
            </DialogTitle>
            <DialogDescription className="text-[12.5px] leading-4 text-[var(--text-secondary)] max-w-[300px] mx-auto">
              For best results, use a PNG or JPG image at least 300 × 300px.
            </DialogDescription>
          </DialogHeader>

          {pendingPhotoUrl && (
            <div
              ref={cropContainerRef}
              onPointerDown={handleCropPointerDown}
              onPointerMove={handleCropPointerMove}
              onPointerUp={handleCropPointerUp}
              onPointerCancel={handleCropPointerUp}
              className="mt-4 relative w-full max-w-[260px] mx-auto aspect-square rounded-[12px] overflow-hidden bg-[#1F1D2B] flex items-center justify-center cursor-grab active:cursor-grabbing select-none touch-none"
            >
              <img
                ref={cropImgRef}
                src={pendingPhotoUrl}
                alt="Crop preview"
                draggable={false}
                style={{
                  transform: `translate(${cropOffset.x}px, ${cropOffset.y}px) scale(${cropZoom})`,
                }}
                className="w-full h-full object-cover pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div className="w-[74%] h-[74%] rounded-full border-[1.5px] border-white shadow-[0_0_0_9999px_rgba(23,22,28,0.34)]" />
              </div>
            </div>
          )}

          {/* shadcn Slider for crop zoom */}
          <div className="mt-4 flex items-center gap-3">
            <ImageIcon className="w-4 h-4 text-[#4F4C5B] shrink-0" strokeWidth={1.6} />
            <Slider
              min={1}
              max={2.4}
              step={0.05}
              value={[cropZoom]}
              onValueChange={(vals) => setCropZoom(vals[0] ?? 1.15)}
              aria-label="Zoom photo"
              className="w-full cursor-pointer"
            />
            <ImageIcon className="w-5 h-5 text-[#4F4C5B] shrink-0" strokeWidth={1.6} />
          </div>

          <div className="mt-5 grid grid-cols-2 items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setPhotoModal('closed')}
              className="h-[40px] rounded-[8px] text-[13.5px] font-medium text-[#5D596A] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSavePhoto}
              className="h-[40px] rounded-[8px] bg-[#17161C] text-white text-[13.5px] font-medium hover:bg-[#292731] cursor-pointer"
            >
              Save Photo
            </Button>
          </div>

          <div className="mt-2.5 text-center">
            <button
              type="button"
              onClick={() => setPhotoModal('upload_failed')}
              className="text-[11px] text-[#9A97A4] hover:text-[#5D596A] cursor-pointer"
            >
              Preview upload failure state
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Crop Photo (Upload Failed) shadcn Dialog */}
      <Dialog
        open={photoModal === 'upload_failed'}
        onOpenChange={(open) => {
          if (!open) setPhotoModal('closed')
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-w-[400px] max-h-[calc(100vh-32px)] overflow-y-auto rounded-[20px] border-[#E6E5EB] px-6 pt-6 pb-6 gap-0"
        >
          <DialogHeader className="text-center sm:text-center space-y-1.5">
            <DialogTitle className="text-[20px] leading-6 font-bold text-[var(--text-primary)]">
              Upload failed
            </DialogTitle>
            <DialogDescription className="text-[12.5px] leading-4 text-[var(--text-secondary)]">
              Check your connection and try again.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 w-full max-w-[260px] mx-auto aspect-square rounded-[12px] bg-[#EFECE6] flex flex-col items-center justify-center gap-3">
            <span className="w-11 h-11 rounded-full bg-white flex items-center justify-center shadow-xs">
              <AlertTriangle className="w-5 h-5 text-[#2B2836]" strokeWidth={1.8} />
            </span>
            <span className="text-[13px] font-medium text-[#353241]">Upload failed</span>
          </div>

          <div className="mt-5 grid grid-cols-2 items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setPhotoModal('closed')}
              className="h-[40px] rounded-[8px] text-[13.5px] font-medium text-[#5D596A] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => {
                if (pendingPhotoUrl) {
                  setPhotoModal('crop')
                } else {
                  setPhotoModal('closed')
                  openFilePicker()
                }
              }}
              className="h-[40px] rounded-[8px] bg-[#17161C] text-white text-[13.5px] font-medium hover:bg-[#292731] cursor-pointer"
            >
              Try Again
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
