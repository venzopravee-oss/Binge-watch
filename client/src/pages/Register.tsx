import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, User, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuthStore } from '../stores/authStore'

export default function Register() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const { register, isLoading } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    setIsVisible(true)
  }, [])

  const handleClose = useCallback(() => {
    setIsVisible(false)
    setTimeout(() => navigate('/'), 200)
  }, [navigate])

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [handleClose])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Register attempt:', { username, email, phone, password: '***' })
    try {
      await register(username, email, phone, password)
      toast.success('Account created! Please log in.')
      navigate('/login')
    } catch (error: any) {
      console.error('Register error:', error)
      console.error('Error response:', error.response)
      const errorMsg = error.response?.data?.error || error.message || 'Registration failed'
      const details = error.response?.data?.details
      if (details && Array.isArray(details)) {
        details.forEach((detail: any) => {
          toast.error(detail.message)
        })
      } else {
        toast.error(errorMsg)
      }
    }
  }

  return (
    <div className="relative min-h-screen bg-[#0f0f0f]">
      {/* Cinematic Background Overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isVisible ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-[40]"
        style={{
          background: 'radial-gradient(circle at center, rgba(0,0,0,0.4), rgba(0,0,0,0.85))',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        }}
        onClick={handleClose}
      />

      {/* Glass Modal */}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, y: '-40%' }}
            animate={{ opacity: 1, y: '-50%' }}
            exit={{ opacity: 0, y: '-40%' }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed top-1/2 left-1/2 z-[50] w-[440px] max-w-[92vw]"
            style={{
              transform: 'translate(-50%, -50%)',
            }}
          >
            <div
              className="relative p-9 md:p-6 rounded-[22px] overflow-hidden"
              style={{
                background: 'rgba(20,20,20,0.55)',
                backdropFilter: 'blur(25px)',
                WebkitBackdropFilter: 'blur(25px)',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 40px 120px rgba(0,0,0,0.9)',
                backgroundImage: 'linear-gradient(120deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02) 40%, transparent 60%)',
              }}
            >
              {/* Close Button */}
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-all"
                aria-label="Close"
              >
                <X size={20} />
              </button>

              {/* Title */}
              <h1 
                className="text-[30px] md:text-[24px] font-bold text-center text-white mb-[26px] tracking-[0.4px]"
              >
                Create Account
              </h1>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Username Input */}
                <div className="relative">
                  <User 
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/45" 
                    size={20} 
                  />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full h-[54px] pl-12 pr-4 rounded-[12px] text-white placeholder:text-white/45 outline-none transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#ff2e63'
                      e.target.style.boxShadow = '0 0 0 3px rgba(255,46,99,.25)'
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = 'rgba(255,255,255,0.08)'
                      e.target.style.boxShadow = 'none'
                    }}
                    placeholder="Username"
                    required
                    minLength={3}
                  />
                </div>

                {/* Email Input */}
                <div className="relative">
                  <Mail 
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/45" 
                    size={20} 
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-[54px] pl-12 pr-4 rounded-[12px] text-white placeholder:text-white/45 outline-none transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#ff2e63'
                      e.target.style.boxShadow = '0 0 0 3px rgba(255,46,99,.25)'
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = 'rgba(255,255,255,0.08)'
                      e.target.style.boxShadow = 'none'
                    }}
                    placeholder="Email address"
                    required
                  />
                </div>

                {/* Phone Input */}
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/45 text-lg">📞</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-[54px] pl-12 pr-4 rounded-[12px] text-white placeholder:text-white/45 outline-none transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#ff2e63'
                      e.target.style.boxShadow = '0 0 0 3px rgba(255,46,99,.25)'
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = 'rgba(255,255,255,0.08)'
                      e.target.style.boxShadow = 'none'
                    }}
                    placeholder="Phone number"
                    required
                  />
                </div>

                {/* Password Input */}
                <div className="relative">
                  <Lock 
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/45" 
                    size={20} 
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-[54px] pl-12 pr-12 rounded-[12px] text-white placeholder:text-white/45 outline-none transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#ff2e63'
                      e.target.style.boxShadow = '0 0 0 3px rgba(255,46,99,.25)'
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = 'rgba(255,255,255,0.08)'
                      e.target.style.boxShadow = 'none'
                    }}
                    placeholder="Password (min 6 chars)"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/45 hover:text-white/70 transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                <p className="text-xs text-white/40 mt-1 ml-1">
                  Password must be 6+ chars with uppercase, lowercase, and number
                </p>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={isLoading}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="w-full h-[54px] rounded-[12px] font-semibold text-[16px] text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  style={{
                    background: 'linear-gradient(135deg, #ff2e63, #ff0844)',
                    boxShadow: '0 10px 30px rgba(255,46,99,.45)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.filter = 'brightness(1.1)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.filter = 'brightness(1)'
                  }}
                >
                  {isLoading ? 'Creating account...' : 'Create Account'}
                </motion.button>
              </form>

              {/* Login Link */}
              <p className="text-center mt-6 text-white/60 text-sm">
                Already have an account?{' '}
                <Link 
                  to="/login" 
                  className="text-[#ff2e63] font-medium hover:underline transition-all"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
