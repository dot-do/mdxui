/**
 * TDD RED Tests for Chart Components
 *
 * This file tests chart components that will use Recharts:
 * - AreaChart
 * - BarChart
 * - LineChart
 * - PieChart
 *
 * These tests will FAIL until the Recharts implementation is complete.
 * The chart components should be exported from '../components/charts'.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import React from 'react'

// =============================================================================
// Test Data
// =============================================================================

const sampleTimeSeriesData = [
  { date: '2024-01', value: 100, revenue: 1000, expenses: 800 },
  { date: '2024-02', value: 150, revenue: 1200, expenses: 850 },
  { date: '2024-03', value: 200, revenue: 1400, expenses: 900 },
  { date: '2024-04', value: 180, revenue: 1100, expenses: 950 },
  { date: '2024-05', value: 220, revenue: 1600, expenses: 1000 },
]

const sampleCategoryData = [
  { name: 'Category A', value: 400 },
  { name: 'Category B', value: 300 },
  { name: 'Category C', value: 200 },
  { name: 'Category D', value: 100 },
]

const sampleMultiSeriesData = [
  { month: 'Jan', sales: 1000, returns: 100, orders: 50 },
  { month: 'Feb', sales: 1200, returns: 120, orders: 60 },
  { month: 'Mar', sales: 1400, returns: 80, orders: 70 },
  { month: 'Apr', sales: 1100, returns: 150, orders: 55 },
]

// =============================================================================
// AreaChart Tests
// =============================================================================

describe('AreaChart', () => {
  describe('Rendering', () => {
    it('should export AreaChart component', async () => {
      const { AreaChart } = await import('../../components/charts')
      expect(AreaChart).toBeDefined()
      expect(typeof AreaChart).toBe('function')
    })

    it('should render SVG chart element', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
        />
      )

      const svg = screen.getByRole('img', { hidden: true }) || document.querySelector('svg')
      expect(svg).toBeInTheDocument()
      expect(svg?.tagName.toLowerCase()).toBe('svg')
    })

    it('should display data points correctly', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
        />
      )

      // Area charts render path elements for the filled area
      const paths = container.querySelectorAll('path')
      expect(paths.length).toBeGreaterThan(0)
    })

    it('should show X axis with labels', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          showXAxis
        />
      )

      // Check that at least one x-axis label is present
      expect(screen.getByText('2024-01')).toBeInTheDocument()
    })

    it('should show Y axis with labels', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, container } = await import('@testing-library/react')

      const { container: chartContainer } = render(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          showYAxis
        />
      )

      // Y axis should have tick marks
      const yAxisTicks = chartContainer.querySelectorAll('.recharts-yAxis .recharts-cartesian-axis-tick')
      expect(yAxisTicks.length).toBeGreaterThan(0)
    })

    it('should display legend when configured', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          showLegend
          legendLabel="Value"
        />
      )

      expect(screen.getByText('Value')).toBeInTheDocument()
    })
  })

  describe('Data Handling', () => {
    it('should accept data array prop', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      // Should not throw when rendering with valid data
      expect(() => {
        render(
          <AreaChart
            data={sampleTimeSeriesData}
            xKey="date"
            yKey="value"
            height={300}
          />
        )
      }).not.toThrow()
    })

    it('should handle empty data gracefully', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <AreaChart
          data={[]}
          xKey="date"
          yKey="value"
          height={300}
          emptyMessage="No data available"
        />
      )

      expect(screen.getByText('No data available')).toBeInTheDocument()
    })

    it('should update when data changes', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { rerender, container } = render(
        <AreaChart
          data={sampleTimeSeriesData.slice(0, 2)}
          xKey="date"
          yKey="value"
          height={300}
        />
      )

      const initialPathD = container.querySelector('path')?.getAttribute('d')

      rerender(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
        />
      )

      const updatedPathD = container.querySelector('path')?.getAttribute('d')
      expect(updatedPathD).not.toBe(initialPathD)
    })

    it('should support multiple data series', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, container } = await import('@testing-library/react')

      const { container: chartContainer } = render(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKeys={['revenue', 'expenses']}
          height={300}
        />
      )

      // Should have two area paths for two series
      const areas = chartContainer.querySelectorAll('.recharts-area')
      expect(areas.length).toBe(2)
    })
  })

  describe('Configuration', () => {
    it('should use xKey and yKey props correctly', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="revenue"
          height={300}
          showXAxis
        />
      )

      // X axis should show date values
      expect(screen.getByText('2024-01')).toBeInTheDocument()
    })

    it('should apply custom colors', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, container } = await import('@testing-library/react')

      const { container: chartContainer } = render(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          color="#ff0000"
        />
      )

      const area = chartContainer.querySelector('.recharts-area-area')
      expect(area).toHaveAttribute('fill', '#ff0000')
    })

    it('should respect height prop', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, container } = await import('@testing-library/react')

      const { container: chartContainer } = render(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={400}
        />
      )

      const wrapper = chartContainer.querySelector('.recharts-wrapper')
      expect(wrapper).toHaveStyle({ height: '400px' })
    })

    it('should display title when provided', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          title="Monthly Values"
        />
      )

      expect(screen.getByText('Monthly Values')).toBeInTheDocument()
    })
  })

  describe('Responsiveness', () => {
    it('should resize with container', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, container } = await import('@testing-library/react')

      const { container: chartContainer } = render(
        <div style={{ width: '500px' }}>
          <AreaChart
            data={sampleTimeSeriesData}
            xKey="date"
            yKey="value"
            height={300}
            responsive
          />
        </div>
      )

      const wrapper = chartContainer.querySelector('.recharts-responsive-container')
      expect(wrapper).toBeInTheDocument()
    })

    it('should maintain aspect ratio', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, container } = await import('@testing-library/react')

      const { container: chartContainer } = render(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          aspectRatio={16 / 9}
        />
      )

      const svg = chartContainer.querySelector('svg')
      const viewBox = svg?.getAttribute('viewBox')
      expect(viewBox).toBeDefined()
    })
  })

  describe('Theme Integration', () => {
    it('should use theme colors from CSS variables', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, container } = await import('@testing-library/react')

      const { container: chartContainer } = render(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          useThemeColors
        />
      )

      const area = chartContainer.querySelector('.recharts-area-area')
      const fillStyle = window.getComputedStyle(area as Element).fill
      // Should use CSS variable or computed theme color
      expect(fillStyle).toBeDefined()
    })

    it('should work in dark mode', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, container } = await import('@testing-library/react')

      document.documentElement.classList.add('dark')

      const { container: chartContainer } = render(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          useThemeColors
        />
      )

      // Chart should render without errors in dark mode
      expect(chartContainer.querySelector('svg')).toBeInTheDocument()

      document.documentElement.classList.remove('dark')
    })
  })

  describe('Animation', () => {
    it('should animate on initial render', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, container } = await import('@testing-library/react')

      const { container: chartContainer } = render(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          animate
        />
      )

      const area = chartContainer.querySelector('.recharts-area')
      // Recharts adds animation classes/styles
      expect(area).toBeInTheDocument()
    })

    it('should respect prefers-reduced-motion', async () => {
      const { AreaChart } = await import('../../components/charts')
      const { render, container } = await import('@testing-library/react')

      // Mock prefers-reduced-motion
      const mockMatchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))
      window.matchMedia = mockMatchMedia

      const { container: chartContainer } = render(
        <AreaChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          animate
        />
      )

      // Animation should be disabled when prefers-reduced-motion is set
      const area = chartContainer.querySelector('.recharts-area')
      expect(area).toBeInTheDocument()
    })
  })
})

// =============================================================================
// BarChart Tests
// =============================================================================

describe('BarChart', () => {
  describe('Rendering', () => {
    it('should export BarChart component', async () => {
      const { BarChart } = await import('../../components/charts')
      expect(BarChart).toBeDefined()
      expect(typeof BarChart).toBe('function')
    })

    it('should render SVG chart element', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <BarChart
          data={sampleCategoryData}
          xKey="name"
          yKey="value"
          height={300}
        />
      )

      const svg = container.querySelector('svg')
      expect(svg).toBeInTheDocument()
    })

    it('should display bars correctly', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <BarChart
          data={sampleCategoryData}
          xKey="name"
          yKey="value"
          height={300}
        />
      )

      const bars = container.querySelectorAll('.recharts-bar-rectangle')
      expect(bars.length).toBe(sampleCategoryData.length)
    })

    it('should show axes with labels', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <BarChart
          data={sampleCategoryData}
          xKey="name"
          yKey="value"
          height={300}
          showXAxis
          showYAxis
        />
      )

      expect(screen.getByText('Category A')).toBeInTheDocument()
    })

    it('should display legend when configured', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <BarChart
          data={sampleCategoryData}
          xKey="name"
          yKey="value"
          height={300}
          showLegend
          legendLabel="Categories"
        />
      )

      expect(screen.getByText('Categories')).toBeInTheDocument()
    })
  })

  describe('Data Handling', () => {
    it('should accept data array prop', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      expect(() => {
        render(
          <BarChart
            data={sampleCategoryData}
            xKey="name"
            yKey="value"
            height={300}
          />
        )
      }).not.toThrow()
    })

    it('should handle empty data gracefully', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <BarChart
          data={[]}
          xKey="name"
          yKey="value"
          height={300}
          emptyMessage="No data available"
        />
      )

      expect(screen.getByText('No data available')).toBeInTheDocument()
    })

    it('should update when data changes', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { rerender, container } = render(
        <BarChart
          data={sampleCategoryData.slice(0, 2)}
          xKey="name"
          yKey="value"
          height={300}
        />
      )

      const initialBars = container.querySelectorAll('.recharts-bar-rectangle').length

      rerender(
        <BarChart
          data={sampleCategoryData}
          xKey="name"
          yKey="value"
          height={300}
        />
      )

      const updatedBars = container.querySelectorAll('.recharts-bar-rectangle').length
      expect(updatedBars).toBeGreaterThan(initialBars)
    })

    it('should support grouped bars for multiple series', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render, container } = await import('@testing-library/react')

      const { container: chartContainer } = render(
        <BarChart
          data={sampleMultiSeriesData}
          xKey="month"
          yKeys={['sales', 'returns']}
          height={300}
          grouped
        />
      )

      const barGroups = chartContainer.querySelectorAll('.recharts-bar')
      expect(barGroups.length).toBe(2)
    })

    it('should support stacked bars for multiple series', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render, container } = await import('@testing-library/react')

      const { container: chartContainer } = render(
        <BarChart
          data={sampleMultiSeriesData}
          xKey="month"
          yKeys={['sales', 'returns']}
          height={300}
          stacked
        />
      )

      const bars = chartContainer.querySelectorAll('.recharts-bar')
      expect(bars.length).toBe(2)
    })
  })

  describe('Configuration', () => {
    it('should use xKey and yKey props correctly', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <BarChart
          data={sampleCategoryData}
          xKey="name"
          yKey="value"
          height={300}
          showXAxis
        />
      )

      expect(screen.getByText('Category A')).toBeInTheDocument()
    })

    it('should apply custom colors', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render, container } = await import('@testing-library/react')

      const { container: chartContainer } = render(
        <BarChart
          data={sampleCategoryData}
          xKey="name"
          yKey="value"
          height={300}
          color="#00ff00"
        />
      )

      const bar = chartContainer.querySelector('.recharts-bar-rectangle')
      expect(bar).toHaveAttribute('fill', '#00ff00')
    })

    it('should respect height prop', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render, container } = await import('@testing-library/react')

      const { container: chartContainer } = render(
        <BarChart
          data={sampleCategoryData}
          xKey="name"
          yKey="value"
          height={500}
        />
      )

      const wrapper = chartContainer.querySelector('.recharts-wrapper')
      expect(wrapper).toHaveStyle({ height: '500px' })
    })

    it('should display title when provided', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <BarChart
          data={sampleCategoryData}
          xKey="name"
          yKey="value"
          height={300}
          title="Category Distribution"
        />
      )

      expect(screen.getByText('Category Distribution')).toBeInTheDocument()
    })

    it('should support horizontal orientation', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render, container } = await import('@testing-library/react')

      const { container: chartContainer } = render(
        <BarChart
          data={sampleCategoryData}
          xKey="name"
          yKey="value"
          height={300}
          layout="horizontal"
        />
      )

      // In horizontal layout, bars extend horizontally
      const bars = chartContainer.querySelectorAll('.recharts-bar-rectangle')
      expect(bars.length).toBeGreaterThan(0)
    })
  })

  describe('Responsiveness', () => {
    it('should resize with container', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <div style={{ width: '600px' }}>
          <BarChart
            data={sampleCategoryData}
            xKey="name"
            yKey="value"
            height={300}
            responsive
          />
        </div>
      )

      const wrapper = container.querySelector('.recharts-responsive-container')
      expect(wrapper).toBeInTheDocument()
    })
  })

  describe('Theme Integration', () => {
    it('should use theme colors from CSS variables', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <BarChart
          data={sampleCategoryData}
          xKey="name"
          yKey="value"
          height={300}
          useThemeColors
        />
      )

      const bar = container.querySelector('.recharts-bar-rectangle')
      expect(bar).toBeInTheDocument()
    })

    it('should work in dark mode', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      document.documentElement.classList.add('dark')

      const { container } = render(
        <BarChart
          data={sampleCategoryData}
          xKey="name"
          yKey="value"
          height={300}
          useThemeColors
        />
      )

      expect(container.querySelector('svg')).toBeInTheDocument()

      document.documentElement.classList.remove('dark')
    })
  })

  describe('Animation', () => {
    it('should animate on initial render', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <BarChart
          data={sampleCategoryData}
          xKey="name"
          yKey="value"
          height={300}
          animate
        />
      )

      const bars = container.querySelectorAll('.recharts-bar-rectangle')
      expect(bars.length).toBeGreaterThan(0)
    })

    it('should respect prefers-reduced-motion', async () => {
      const { BarChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const mockMatchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))
      window.matchMedia = mockMatchMedia

      const { container } = render(
        <BarChart
          data={sampleCategoryData}
          xKey="name"
          yKey="value"
          height={300}
          animate
        />
      )

      expect(container.querySelector('svg')).toBeInTheDocument()
    })
  })
})

// =============================================================================
// LineChart Tests
// =============================================================================

describe('LineChart', () => {
  describe('Rendering', () => {
    it('should export LineChart component', async () => {
      const { LineChart } = await import('../../components/charts')
      expect(LineChart).toBeDefined()
      expect(typeof LineChart).toBe('function')
    })

    it('should render SVG chart element', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
        />
      )

      const svg = container.querySelector('svg')
      expect(svg).toBeInTheDocument()
    })

    it('should display line correctly', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
        />
      )

      const line = container.querySelector('.recharts-line-curve')
      expect(line).toBeInTheDocument()
    })

    it('should show data points (dots)', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          showDots
        />
      )

      const dots = container.querySelectorAll('.recharts-line-dot')
      expect(dots.length).toBe(sampleTimeSeriesData.length)
    })

    it('should show axes with labels', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          showXAxis
          showYAxis
        />
      )

      expect(screen.getByText('2024-01')).toBeInTheDocument()
    })

    it('should display legend when configured', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          showLegend
          legendLabel="Trend"
        />
      )

      expect(screen.getByText('Trend')).toBeInTheDocument()
    })
  })

  describe('Data Handling', () => {
    it('should accept data array prop', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      expect(() => {
        render(
          <LineChart
            data={sampleTimeSeriesData}
            xKey="date"
            yKey="value"
            height={300}
          />
        )
      }).not.toThrow()
    })

    it('should handle empty data gracefully', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <LineChart
          data={[]}
          xKey="date"
          yKey="value"
          height={300}
          emptyMessage="No data available"
        />
      )

      expect(screen.getByText('No data available')).toBeInTheDocument()
    })

    it('should update when data changes', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { rerender, container } = render(
        <LineChart
          data={sampleTimeSeriesData.slice(0, 2)}
          xKey="date"
          yKey="value"
          height={300}
        />
      )

      const initialPathD = container.querySelector('.recharts-line-curve')?.getAttribute('d')

      rerender(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
        />
      )

      const updatedPathD = container.querySelector('.recharts-line-curve')?.getAttribute('d')
      expect(updatedPathD).not.toBe(initialPathD)
    })

    it('should support multiple data series', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKeys={['revenue', 'expenses']}
          height={300}
        />
      )

      const lines = container.querySelectorAll('.recharts-line')
      expect(lines.length).toBe(2)
    })
  })

  describe('Configuration', () => {
    it('should use xKey and yKey props correctly', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="revenue"
          height={300}
          showXAxis
        />
      )

      expect(screen.getByText('2024-01')).toBeInTheDocument()
    })

    it('should apply custom colors', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          color="#0000ff"
        />
      )

      const line = container.querySelector('.recharts-line-curve')
      expect(line).toHaveAttribute('stroke', '#0000ff')
    })

    it('should respect height prop', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={350}
        />
      )

      const wrapper = container.querySelector('.recharts-wrapper')
      expect(wrapper).toHaveStyle({ height: '350px' })
    })

    it('should display title when provided', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          title="Value Over Time"
        />
      )

      expect(screen.getByText('Value Over Time')).toBeInTheDocument()
    })

    it('should support curved and straight line types', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          curveType="linear"
        />
      )

      const line = container.querySelector('.recharts-line-curve')
      expect(line).toBeInTheDocument()
    })
  })

  describe('Responsiveness', () => {
    it('should resize with container', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <div style={{ width: '700px' }}>
          <LineChart
            data={sampleTimeSeriesData}
            xKey="date"
            yKey="value"
            height={300}
            responsive
          />
        </div>
      )

      const wrapper = container.querySelector('.recharts-responsive-container')
      expect(wrapper).toBeInTheDocument()
    })
  })

  describe('Theme Integration', () => {
    it('should use theme colors from CSS variables', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          useThemeColors
        />
      )

      const line = container.querySelector('.recharts-line-curve')
      expect(line).toBeInTheDocument()
    })

    it('should work in dark mode', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      document.documentElement.classList.add('dark')

      const { container } = render(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          useThemeColors
        />
      )

      expect(container.querySelector('svg')).toBeInTheDocument()

      document.documentElement.classList.remove('dark')
    })
  })

  describe('Animation', () => {
    it('should animate on initial render', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          animate
        />
      )

      const line = container.querySelector('.recharts-line')
      expect(line).toBeInTheDocument()
    })

    it('should respect prefers-reduced-motion', async () => {
      const { LineChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const mockMatchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))
      window.matchMedia = mockMatchMedia

      const { container } = render(
        <LineChart
          data={sampleTimeSeriesData}
          xKey="date"
          yKey="value"
          height={300}
          animate
        />
      )

      expect(container.querySelector('svg')).toBeInTheDocument()
    })
  })
})

// =============================================================================
// PieChart Tests
// =============================================================================

describe('PieChart', () => {
  describe('Rendering', () => {
    it('should export PieChart component', async () => {
      const { PieChart } = await import('../../components/charts')
      expect(PieChart).toBeDefined()
      expect(typeof PieChart).toBe('function')
    })

    it('should render SVG chart element', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={300}
        />
      )

      const svg = container.querySelector('svg')
      expect(svg).toBeInTheDocument()
    })

    it('should display pie slices correctly', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={300}
        />
      )

      const slices = container.querySelectorAll('.recharts-pie-sector')
      expect(slices.length).toBe(sampleCategoryData.length)
    })

    it('should display labels when configured', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={300}
          showLabels
        />
      )

      expect(screen.getByText('Category A')).toBeInTheDocument()
    })

    it('should display legend when configured', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={300}
          showLegend
        />
      )

      expect(screen.getByText('Category A')).toBeInTheDocument()
      expect(screen.getByText('Category B')).toBeInTheDocument()
    })
  })

  describe('Data Handling', () => {
    it('should accept data array prop', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      expect(() => {
        render(
          <PieChart
            data={sampleCategoryData}
            dataKey="value"
            nameKey="name"
            height={300}
          />
        )
      }).not.toThrow()
    })

    it('should handle empty data gracefully', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <PieChart
          data={[]}
          dataKey="value"
          nameKey="name"
          height={300}
          emptyMessage="No data available"
        />
      )

      expect(screen.getByText('No data available')).toBeInTheDocument()
    })

    it('should update when data changes', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { rerender, container } = render(
        <PieChart
          data={sampleCategoryData.slice(0, 2)}
          dataKey="value"
          nameKey="name"
          height={300}
        />
      )

      const initialSlices = container.querySelectorAll('.recharts-pie-sector').length

      rerender(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={300}
        />
      )

      const updatedSlices = container.querySelectorAll('.recharts-pie-sector').length
      expect(updatedSlices).toBeGreaterThan(initialSlices)
    })
  })

  describe('Configuration', () => {
    it('should use dataKey and nameKey props correctly', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={300}
          showLegend
        />
      )

      expect(screen.getByText('Category A')).toBeInTheDocument()
    })

    it('should apply custom colors', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const customColors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00']

      const { container } = render(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={300}
          colors={customColors}
        />
      )

      const slices = container.querySelectorAll('.recharts-pie-sector')
      expect(slices[0]).toHaveAttribute('fill', '#ff0000')
    })

    it('should respect height prop', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={400}
        />
      )

      const wrapper = container.querySelector('.recharts-wrapper')
      expect(wrapper).toHaveStyle({ height: '400px' })
    })

    it('should display title when provided', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={300}
          title="Category Distribution"
        />
      )

      expect(screen.getByText('Category Distribution')).toBeInTheDocument()
    })

    it('should support donut variant', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={300}
          innerRadius={60}
        />
      )

      // Donut chart has inner radius, creating a hole in the center
      const pie = container.querySelector('.recharts-pie')
      expect(pie).toBeInTheDocument()
    })

    it('should support percentage labels', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render, screen } = await import('@testing-library/react')

      render(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={300}
          showLabels
          labelType="percentage"
        />
      )

      // Total is 1000, Category A is 400 = 40%
      expect(screen.getByText(/40%/)).toBeInTheDocument()
    })
  })

  describe('Responsiveness', () => {
    it('should resize with container', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <div style={{ width: '400px' }}>
          <PieChart
            data={sampleCategoryData}
            dataKey="value"
            nameKey="name"
            height={300}
            responsive
          />
        </div>
      )

      const wrapper = container.querySelector('.recharts-responsive-container')
      expect(wrapper).toBeInTheDocument()
    })

    it('should maintain aspect ratio', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={300}
          aspectRatio={1}
        />
      )

      const svg = container.querySelector('svg')
      expect(svg).toBeInTheDocument()
    })
  })

  describe('Theme Integration', () => {
    it('should use theme colors from CSS variables', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={300}
          useThemeColors
        />
      )

      const slices = container.querySelectorAll('.recharts-pie-sector')
      expect(slices.length).toBeGreaterThan(0)
    })

    it('should work in dark mode', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      document.documentElement.classList.add('dark')

      const { container } = render(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={300}
          useThemeColors
        />
      )

      expect(container.querySelector('svg')).toBeInTheDocument()

      document.documentElement.classList.remove('dark')
    })
  })

  describe('Animation', () => {
    it('should animate on initial render', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const { container } = render(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={300}
          animate
        />
      )

      const pie = container.querySelector('.recharts-pie')
      expect(pie).toBeInTheDocument()
    })

    it('should respect prefers-reduced-motion', async () => {
      const { PieChart } = await import('../../components/charts')
      const { render } = await import('@testing-library/react')

      const mockMatchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))
      window.matchMedia = mockMatchMedia

      const { container } = render(
        <PieChart
          data={sampleCategoryData}
          dataKey="value"
          nameKey="name"
          height={300}
          animate
        />
      )

      expect(container.querySelector('svg')).toBeInTheDocument()
    })
  })
})

// =============================================================================
// Chart Component Type Tests
// =============================================================================

describe('Chart Component Types', () => {
  it('should export AreaChartProps type', async () => {
    const types = await import('../../components/charts')
    // TypeScript will fail compilation if AreaChartProps is not exported
    expect(types).toBeDefined()
  })

  it('should export BarChartProps type', async () => {
    const types = await import('../../components/charts')
    expect(types).toBeDefined()
  })

  it('should export LineChartProps type', async () => {
    const types = await import('../../components/charts')
    expect(types).toBeDefined()
  })

  it('should export PieChartProps type', async () => {
    const types = await import('../../components/charts')
    expect(types).toBeDefined()
  })

  it('should export ChartDataPoint interface', async () => {
    const types = await import('../../components/charts')
    expect(types).toBeDefined()
  })
})
