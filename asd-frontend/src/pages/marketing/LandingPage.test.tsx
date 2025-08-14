import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from '../../components/ui/provider'
import { LandingPage } from './LandingPage'

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <Provider>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </Provider>
  )
}

describe('LandingPage', () => {
  it('renders the main sections correctly', () => {
    renderWithProviders(<LandingPage />)

    // Check if main heading is present
    expect(screen.getByText('连接心灵，共创未来')).toBeInTheDocument()

    // Check if value proposition section is rendered
    expect(screen.getByText('为什么选择我们？')).toBeInTheDocument()

    // Check if features section is rendered
    expect(screen.getByText('核心功能特色')).toBeInTheDocument()

    // Check if testimonials section is rendered
    expect(screen.getByText('用户的信任与认可')).toBeInTheDocument()
  })

  it('displays the main CTA button', () => {
    renderWithProviders(<LandingPage />)
    
    const ctaButton = screen.getByText('立即开始体验')
    expect(ctaButton).toBeInTheDocument()
  })

  it('displays key value propositions', () => {
    renderWithProviders(<LandingPage />)

    expect(screen.getByText('专业可靠')).toBeInTheDocument()
    expect(screen.getByText('隐私保护')).toBeInTheDocument()
    expect(screen.getByText('个性化服务')).toBeInTheDocument()
  })

  it('displays core features', () => {
    renderWithProviders(<LandingPage />)

    expect(screen.getByText('智能匹配系统')).toBeInTheDocument()
    expect(screen.getByText('专业合作网络')).toBeInTheDocument()
    expect(screen.getByText('AI智能助手')).toBeInTheDocument()
  })

  it('displays user testimonials', () => {
    renderWithProviders(<LandingPage />)

    expect(screen.getByText('张小姐')).toBeInTheDocument()
    expect(screen.getByText('李同学')).toBeInTheDocument()
    expect(screen.getByText('王先生')).toBeInTheDocument()
  })

  it('displays service guarantees', () => {
    renderWithProviders(<LandingPage />)

    expect(screen.getByText('完全隐私保护')).toBeInTheDocument()
    expect(screen.getByText('AI免费服务')).toBeInTheDocument()
    expect(screen.getByText('专业品质保证')).toBeInTheDocument()
    expect(screen.getByText('社会责任担当')).toBeInTheDocument()
  })
})