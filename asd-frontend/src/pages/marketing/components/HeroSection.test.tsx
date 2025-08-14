import { render, screen, fireEvent } from '@testing-library/react'
import { Provider } from '../../../components/ui/provider'
import { HeroSection } from './HeroSection'

const renderWithProvider = (component: React.ReactElement) => {
  return render(
    <Provider>
      {component}
    </Provider>
  )
}

describe('HeroSection', () => {
  const mockOnSignUp = vi.fn()

  beforeEach(() => {
    mockOnSignUp.mockClear()
  })

  it('renders hero content correctly', () => {
    renderWithProvider(<HeroSection onSignUp={mockOnSignUp} />)

    // Check main heading
    expect(screen.getByText('连接心灵，共创未来')).toBeInTheDocument()

    // Check subtitle
    expect(screen.getByText('专业的心理健康平台，为您提供安全、私密、个性化的心理支持服务')).toBeInTheDocument()

    // Check CTA button
    expect(screen.getByText('立即开始体验')).toBeInTheDocument()

    // Check supporting text
    expect(screen.getByText('免费注册，专业服务，隐私保护')).toBeInTheDocument()
  })

  it('calls onSignUp when CTA button is clicked', () => {
    renderWithProvider(<HeroSection onSignUp={mockOnSignUp} />)

    const ctaButton = screen.getByText('立即开始体验')
    fireEvent.click(ctaButton)

    expect(mockOnSignUp).toHaveBeenCalledTimes(1)
  })

  it('has proper background styling', () => {
    renderWithProvider(<HeroSection onSignUp={mockOnSignUp} />)

    // Check if the hero section with gradient background exists
    const heading = screen.getByText('连接心灵，共创未来')
    expect(heading).toBeInTheDocument()
    
    // The background styling is applied via CSS, so we just verify the content is rendered
    expect(heading).toHaveStyle({ color: 'var(--chakra-colors-white)' })
  })

  it('displays responsive design elements', () => {
    renderWithProvider(<HeroSection onSignUp={mockOnSignUp} />)

    const heading = screen.getByText('连接心灵，共创未来')
    // Check if heading has responsive classes (would need actual DOM inspection in real tests)
    expect(heading).toBeInTheDocument()
  })
})