import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AuthPage } from './AuthPage'

// Mock the auth client
vi.mock('../lib/auth-client', () => ({
  authClient: {
    signIn: {
      email: vi.fn()
    },
    signUp: {
      email: vi.fn()
    }
  }
}))

// Mock the useAuth hook
vi.mock('../hooks/useAuth', () => ({
  useAuth: vi.fn(() => ({
    isAuthenticated: false,
    isLoading: false,
    user: null,
    session: null
  }))
}))

const renderAuthPage = () => {
  return render(
    <MemoryRouter>
      <AuthPage />
    </MemoryRouter>
  )
}

describe('AuthPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders login form by default', () => {
    renderAuthPage()
    
    expect(screen.getByText('欢迎回来')).toBeInTheDocument()
    expect(screen.getByText('登录您的账户')).toBeInTheDocument()
    expect(screen.getByLabelText('邮箱地址')).toBeInTheDocument()
    expect(screen.getByLabelText('密码')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '登录' })).toBeInTheDocument()
  })

  it('switches to role selection when register link is clicked', async () => {
    const user = userEvent.setup()
    renderAuthPage()
    
    const registerLink = screen.getByRole('button', { name: '立即注册' })
    await user.click(registerLink)
    
    expect(screen.getByText('选择您的身份')).toBeInTheDocument()
    expect(screen.getByText('家长用户')).toBeInTheDocument()
    expect(screen.getByText('专业人员')).toBeInTheDocument()
  })

  it('switches back to login when login link is clicked from role selection', async () => {
    const user = userEvent.setup()
    renderAuthPage()
    
    // Go to role selection first
    await user.click(screen.getByRole('button', { name: '立即注册' }))
    
    // Then go back to login
    const loginLink = screen.getByRole('button', { name: '立即登录' })
    await user.click(loginLink)
    
    expect(screen.getByText('欢迎回来')).toBeInTheDocument()
  })

  it('proceeds to registration wizard after role selection', async () => {
    const user = userEvent.setup()
    renderAuthPage()
    
    // Go to role selection
    await user.click(screen.getByRole('button', { name: '立即注册' }))
    
    // Select parent role
    await user.click(screen.getByText('家长用户'))
    await user.click(screen.getByRole('button', { name: '继续注册' }))
    
    expect(screen.getByText('创建账户')).toBeInTheDocument()
    expect(screen.getByText('第 1 步，共 4 步')).toBeInTheDocument()
  })

  it('displays loading state when authentication is being checked', () => {
    const { useAuth } = require('../hooks/useAuth')
    useAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: true,
      user: null,
      session: null
    })

    renderAuthPage()
    
    expect(screen.getByText('检查登录状态...')).toBeInTheDocument()
  })

  it('shows forgot password alert when clicked', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
    const user = userEvent.setup()
    renderAuthPage()
    
    const forgotPasswordButton = screen.getByRole('button', { name: '忘记密码？' })
    await user.click(forgotPasswordButton)
    
    expect(alertSpy).toHaveBeenCalledWith('忘记密码功能待实现')
    
    alertSpy.mockRestore()
  })
})