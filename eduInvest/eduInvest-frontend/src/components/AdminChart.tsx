import React, { useRef, useEffect, useState } from 'react';
import { Card, Skeleton, Select, Button } from 'antd';
import { Calendar, Download, RefreshCw } from 'lucide-react';

interface AdminChartProps {
  type: 'line' | 'bar' | 'pie' | 'doughnut' | 'radar' | 'area';
  data: any;
  options?: any;
  title?: string;
  subtitle?: string;
  height?: number;
  loading?: boolean;
  className?: string;
  showControls?: boolean;
  onRefresh?: () => void;
  onExport?: () => void;
  periodOptions?: { label: string; value: string }[];
  selectedPeriod?: string;
  onPeriodChange?: (period: string) => void;
}

const AdminChart: React.FC<AdminChartProps> = ({
  type,
  data,
  options = {},
  title,
  subtitle,
  height = 300,
  loading = false,
  className = '',
  showControls = true,
  onRefresh,
  onExport,
  periodOptions = [
    { label: '7 days', value: '7d' },
    { label: '30 days', value: '30d' },
    { label: '3 months', value: '3m' },
    { label: '6 months', value: '6m' },
    { label: '1 year', value: '1y' }
  ],
  selectedPeriod = '30d',
  onPeriodChange
}) => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const [chartInstance, setChartInstance] = useState<any>(null);

  // Default chart options based on type
  const getDefaultOptions = () => {
    const baseOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top' as const,
          labels: {
            usePointStyle: true,
            padding: 20,
            font: {
              size: 12,
              family: 'Inter, sans-serif'
            }
          }
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleColor: 'white',
          bodyColor: 'white',
          borderColor: '#e5e7eb',
          borderWidth: 1,
          cornerRadius: 8,
          displayColors: true,
          intersect: false,
          mode: 'index' as const
        }
      },
      scales: type !== 'pie' && type !== 'doughnut' ? {
        x: {
          display: true,
          grid: {
            display: false
          },
          ticks: {
            font: {
              size: 11,
              family: 'Inter, sans-serif'
            },
            color: '#6b7280'
          }
        },
        y: {
          display: true,
          grid: {
            color: '#f3f4f6',
            drawBorder: false
          },
          ticks: {
            font: {
              size: 11,
              family: 'Inter, sans-serif'
            },
            color: '#6b7280'
          }
        }
      } : undefined
    };

    return { ...baseOptions, ...options };
  };

  useEffect(() => {
    if (!loading && data) {
      // Import Chart.js dynamically with all required components
      import('chart.js').then(({ Chart, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler, RadialLinearScale, LineController, BarController, DoughnutController, PieController, RadarController }) => {
        // Register required scales, elements, and controllers
        Chart.register(
          CategoryScale,
          LinearScale,
          BarElement,
          LineElement,
          PointElement,
          ArcElement,
          Title,
          Tooltip,
          Legend,
          Filler,
          RadialLinearScale,
          LineController,
          BarController,
          DoughnutController,
          PieController,
          RadarController
        );

        // Use setTimeout to ensure DOM is ready
        setTimeout(() => {
          try {
            // Destroy existing chart
            if (chartInstance) {
              chartInstance.destroy();
              setChartInstance(null);
            }

            // Ensure canvas is available
            if (!chartRef.current) {
              console.warn('Canvas element not available');
              return;
            }

            // Clear any existing chart on the canvas
            const ctx = chartRef.current.getContext('2d');
            if (ctx) {
              ctx.clearRect(0, 0, chartRef.current.width, chartRef.current.height);
            }

            // Reset canvas dimensions to force re-render
            chartRef.current.width = chartRef.current.offsetWidth;
            chartRef.current.height = chartRef.current.offsetHeight;

            // Create new chart
            const newChart = new Chart(chartRef.current, {
              type: type as any,
              data,
              options: getDefaultOptions()
            });

            setChartInstance(newChart);
          } catch (error) {
            console.error('Failed to create chart:', error);
          }
        }, 100);
      }).catch(error => {
        console.error('Failed to load Chart.js:', error);
      });
    }

    return () => {
      if (chartInstance) {
        try {
          chartInstance.destroy();
        } catch (error) {
          console.warn('Error destroying chart:', error);
        }
        setChartInstance(null);
      }
    };
  }, [type, data, loading, options]);

  const LoadingSkeleton = () => (
    <div style={{ padding: '20px' }}>
      <Skeleton.Input active style={{ width: '100%', height: '20px', marginBottom: '16px' }} />
      <Skeleton.Input active style={{ width: '100%', height: `${height - 60}px` }} />
    </div>
  );

  const ChartControls = () => (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center',
      marginBottom: '16px',
      flexWrap: 'wrap',
      gap: '8px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {periodOptions.length > 0 && (
          <Select
            value={selectedPeriod}
            onChange={onPeriodChange}
            options={periodOptions}
            style={{ minWidth: '120px' }}
            suffixIcon={<Calendar size={14} />}
          />
        )}
      </div>
      
      <div style={{ display: 'flex', gap: '8px' }}>
        {onRefresh && (
          <Button
            type="text"
            icon={<RefreshCw size={14} />}
            onClick={onRefresh}
            size="small"
          >
            Refresh
          </Button>
        )}
        {onExport && (
          <Button
            type="text"
            icon={<Download size={14} />}
            onClick={onExport}
            size="small"
          >
            Export
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <Card
      className={`admin-chart-container ${className}`}
      style={{
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb',
        transition: 'all 0.3s ease',
        height: 'fit-content',
        minHeight: `${height + 120}px`
      }}
      bodyStyle={{
        padding: '20px'
      }}
    >
      {(title || subtitle) && (
        <div style={{ marginBottom: '16px' }}>
          {title && (
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: '600',
              color: '#1f2937',
              margin: '0 0 4px 0'
            }}>
              {title}
            </h3>
          )}
          {subtitle && (
            <p style={{
              fontSize: '0.875rem',
              color: '#6b7280',
              margin: '0'
            }}>
              {subtitle}
            </p>
          )}
        </div>
      )}

      {showControls && <ChartControls />}

      <div style={{ 
        height: `${height}px`, 
        position: 'relative',
        borderRadius: '8px',
        overflow: 'hidden',
        width: '100%',
        maxWidth: '100%'
      }}>
        {loading ? (
          <LoadingSkeleton />
        ) : (
          <canvas 
            key={`chart-${type}-${Math.random()}`}
            ref={chartRef}
            style={{ 
              maxHeight: '100%',
              maxWidth: '100%',
              width: '100%',
              height: '100%',
              display: 'block'
            }}
          />
        )}
      </div>
    </Card>
  );
};

export default AdminChart;
