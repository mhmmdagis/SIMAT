import { Sun, Moon } from 'lucide-react'

const ThemeToggle = ({ isScrolled, themeDark, onToggle }) => {
  const handleToggle = () => onToggle?.()

  return (
    <div className="flex items-center gap-2 md:gap-3">
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Mode terang"
        className={`p-0.5 transition-colors ${isScrolled ? 'text-gray-500 hover:text-yellow-500' : 'text-white/70 hover:text-white'}`}
      >
        <Sun className="w-4 h-4 md:w-5 md:h-5" />
      </button>

      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={themeDark}
        aria-label={themeDark ? 'Mode terang' : 'Mode gelap'}
        className={`w-[48px] md:w-[52px] h-6 md:h-7 rounded-full border relative flex items-center px-1 cursor-pointer transition-colors ${
          isScrolled ? 'border-gray-300 hover:border-gray-400' : 'border-white/30 hover:border-white/50'
        }`}
      >
        <span
          className={`block w-4 h-4 md:w-5 md:h-5 rounded-full bg-[#2196F3] shadow-md absolute top-1/2 -translate-y-1/2 transition-all duration-200 ${
            themeDark ? 'left-[calc(100%-1.25rem)] md:left-[calc(100%-1.375rem)]' : 'left-1'
          }`}
        />
      </button>

      <button
        type="button"
        onClick={handleToggle}
        aria-label="Mode gelap"
        className={`p-0.5 transition-colors ${isScrolled ? 'text-gray-400 hover:text-blue-600' : 'text-white/70 hover:text-white'}`}
      >
        <Moon className="w-4 h-4 md:w-5 md:h-5" />
      </button>
    </div>
  )
}

export default ThemeToggle
