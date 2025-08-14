import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from '../../components/ui/provider'
import { RegisterPage } from './RegisterPage'

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <Provider>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </Provider>
  )
}

// Mock useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate
  }
})

describe('RegisterPage', () => {
  beforeEach(() => {
    mockNavigate.mockClear()
    // Mock console.log to avoid test noise
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders registration form correctly', () => {
    renderWithProviders(<RegisterPage />)

    // Check page title
    expect(screen.getByText('欢迎加入我们')).toBeInTheDocument()
    expect(screen.getByText('开始您的心理健康之旅')).toBeInTheDocument()

    // Check form fields
    expect(screen.getByLabelText('邮箱地址')).toBeInTheDocument()
    expect(screen.getByLabelText('密码')).toBeInTheDocument()
    expect(screen.getByLabelText('确认密码')).toBeInTheDocument()

    // Check buttons
    expect(screen.getByText('注册账户')).toBeInTheDocument()
    expect(screen.getByText('返回首页')).toBeInTheDocument()

    // Check terms text
    expect(screen.getByText('注册即表示您同意我们的服务条款和隐私政策')).toBeInTheDocument()
  })

  it('allows user to input form data', async () => {
    renderWithProviders(<RegisterPage />)

    const emailInput = screen.getByLabelText('邮箱地址')
    const passwordInput = screen.getByLabelText('密码')
    const confirmPasswordInput = screen.getByLabelText('确认密码')

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'password123' } })
    fireEvent.change(confirmPasswordInput, { target: { value: 'password123' } })

    expect(emailInput).toHaveValue('test@example.com')
    expect(passwordInput).toHaveValue('password123')
    expect(confirmPasswordInput).toHaveValue('password123')
  })

  it('handles form submission', async () => {
    renderWithProviders(<RegisterPage />)

    const emailInput = screen.getByLabelText('邮箱地址')
    const passwordInput = screen.getByLabelText('密码')
    const confirmPasswordInput = screen.getByLabelText('确认密码')
    const submitButton = screen.getByText('注册账户')

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'password123' } })
    fireEvent.change(confirmPasswordInput, { target: { value: 'password123' } })
    fireEvent.click(submitButton)

    // Form submission should be handled (currently just logs)
    expect(console.log).toHaveBeenCalledWith('Registration submitted')
  })

  it('navigates back to home when back button is clicked', async () => {
    renderWithProviders(<RegisterPage />)

    const backButton = screen.getByText('返回首页')
    fireEvent.click(backButton)

    expect(mockNavigate).toHaveBeenCalledWith('/')
  })

  it('has proper form validation attributes', () => {
    renderWithProviders(<RegisterPage />)

    const emailInput = screen.getByLabelText('邮箱地址')
    const passwordInputs = screen.getAllByLabelText(/密码/)

    expect(emailInput).toHaveAttribute('type', 'email')
    expect(emailInput).toBeRequired()
    
    passwordInputs.forEach(input => {
      expect(input).toHaveAttribute('type', 'password')
      expect(input).toBeRequired()
    })
  })
})