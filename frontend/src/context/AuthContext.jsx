import { createContext, useState, useEffect } from 'react'

export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem('user')
    
    if (savedUser && savedUser !== 'undefined' && savedUser !== 'null') {
      try {
        setUser(JSON.parse(savedUser))
      } catch (e) {
        console.error('Invalid user data in localStorage')
        localStorage.removeItem('user')  // Xóa dữ liệu hỏng
      }
    }
    
    setLoading(false)
  }, [])

  const login = (userData) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('user')
  }

  // Cập nhật một phần thông tin user hiện tại (vd: sau khi đổi tên/avatar)
  // mà không cần đăng nhập lại.
  const updateUser = (partialData) => {
    setUser((prev) => {
      const next = { ...prev, ...partialData }
      localStorage.setItem('user', JSON.stringify(next))
      return next
    })
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  )
}