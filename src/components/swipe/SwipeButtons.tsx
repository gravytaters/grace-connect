interface SwipeButtonsProps {
  onPass: () => void
  onLike: () => void
  onSuperLike: () => void
  disabled?: boolean
}

export function SwipeButtons({ onPass, onLike, onSuperLike, disabled }: SwipeButtonsProps) {
  return (
    <div className="flex items-center justify-center gap-6">
      <button
        type="button"
        disabled={disabled}
        onClick={onPass}
        className="w-14 h-14 rounded-full bg-white shadow-lg flex items-center justify-center text-2xl text-red-400 hover:scale-110 transition-transform disabled:opacity-40"
        title="Pass"
      >
        ✕
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={onSuperLike}
        className="w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center text-xl text-blue-400 hover:scale-110 transition-transform disabled:opacity-40"
        title="Super like"
      >
        ⭐
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={onLike}
        className="w-14 h-14 rounded-full bg-white shadow-lg flex items-center justify-center text-2xl text-green-500 hover:scale-110 transition-transform disabled:opacity-40"
        title="Like"
      >
        ♥
      </button>
    </div>
  )
}
