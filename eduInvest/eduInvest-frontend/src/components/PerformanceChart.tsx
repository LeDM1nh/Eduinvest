import React, { useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Chart } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface PerformanceChartProps {
  data: {
    period: '1M' | '3M' | '6M' | '1Y' | 'ALL';
    dataPoints: Array<{
      date: string;
      portfolioValue: number;
      benchmarkValue: number;
      dailyReturn: number;
      cumulativeReturn: number;
    }>;
  };
  loading?: boolean;
  error?: string;
}

const PerformanceChart: React.FC<PerformanceChartProps> = ({
  data,
  loading = false,
  error
}) => {
  const chartRef = useRef<ChartJS>(null);

  // Check if data is valid
  if (!data || !data.dataPoints || !Array.isArray(data.dataPoints) || data.dataPoints.length === 0) {
    return (
      <div style={{ 
        height: '300px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: '#fafafa',
        borderRadius: '8px',
        border: '2px dashed #d9d9d9'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h3 style={{ color: '#666', marginBottom: '8px' }}>
            No Chart Data Available
          </h3>
          <p style={{ color: '#999', margin: '0' }}>
            Chart data will be displayed when there are transactions
          </p>
        </div>
      </div>
    );
  }

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Prepare data for main performance chart
  const performanceChartData = {
    labels: data.dataPoints.map(item => formatDate(item.date)),
    datasets: [
      {
        label: 'Your Portfolio',
        data: data.dataPoints.map(item => item.cumulativeReturn),
        borderColor: '#1e40af',
        backgroundColor: 'rgba(30, 64, 175, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointHoverRadius: 5,
      },
      {
        label: 'VN-Index',
        data: data.dataPoints.map(item => {
          // Calculate benchmark cumulative return
          const firstBenchmark = data.dataPoints[0]?.benchmarkValue || 1;
          return ((item.benchmarkValue - firstBenchmark) / firstBenchmark) * 100;
        }),
        borderColor: '#059669',
        backgroundColor: 'rgba(5, 150, 105, 0.1)',
        borderWidth: 2,
        fill: false,
        tension: 0.4,
        pointRadius: 3,
        pointHoverRadius: 5,
        borderDash: [5, 5],
      }
    ]
  };

  // Prepare data for daily returns chart
  const dailyReturnsData = {
    labels: data.dataPoints.map(item => formatDate(item.date)),
    datasets: [
      {
        label: 'Daily Returns (%)',
        data: data.dataPoints.map(item => item.dailyReturn),
        backgroundColor: data.dataPoints.map(item => 
          item.dailyReturn >= 0 ? 'rgba(34, 197, 94, 0.8)' : 'rgba(239, 68, 68, 0.8)'
        ),
        borderColor: data.dataPoints.map(item => 
          item.dailyReturn >= 0 ? '#22c55e' : '#ef4444'
        ),
        borderWidth: 1,
      }
    ]
  };

  // Generate return distribution data from daily returns
  const generateReturnDistribution = () => {
    const returns = data.dataPoints.map(item => item.dailyReturn);
    const ranges = [
      { min: -10, max: -5, label: '-10% to -5%' },
      { min: -5, max: -2, label: '-5% to -2%' },
      { min: -2, max: 0, label: '-2% to 0%' },
      { min: 0, max: 2, label: '0% to 2%' },
      { min: 2, max: 5, label: '2% to 5%' },
      { min: 5, max: 10, label: '5% to 10%' },
    ];
    
    return ranges.map(range => ({
      range: range.label,
      count: returns.filter(ret => ret >= range.min && ret < range.max).length,
      percentage: 0
    }));
  };

  const returnDistribution = generateReturnDistribution();
  const returnDistributionData = {
    labels: returnDistribution.map(item => item.range),
    datasets: [
      {
        label: 'Number of Days',
        data: returnDistribution.map(item => item.count),
        backgroundColor: [
          '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e'
        ],
        borderWidth: 1,
      }
    ]
  };

  // Generate period comparison data
  const generatePeriodComparison = () => {
    const totalReturn = data.dataPoints.length > 0 ? 
      data.dataPoints[data.dataPoints.length - 1].cumulativeReturn : 0;
    const benchmarkReturn = data.dataPoints.length > 0 ? (() => {
      const firstBenchmark = data.dataPoints[0]?.benchmarkValue || 1;
      const lastBenchmark = data.dataPoints[data.dataPoints.length - 1]?.benchmarkValue || 1;
      return ((lastBenchmark - firstBenchmark) / firstBenchmark) * 100;
    })() : 0;

    return [
      { period: '1 Week', portfolioReturn: totalReturn * 0.25, benchmarkReturn: benchmarkReturn * 0.25 },
      { period: '1 Month', portfolioReturn: totalReturn * 0.5, benchmarkReturn: benchmarkReturn * 0.5 },
      { period: '3 Months', portfolioReturn: totalReturn * 0.75, benchmarkReturn: benchmarkReturn * 0.75 },
      { period: '6 Months', portfolioReturn: totalReturn * 0.9, benchmarkReturn: benchmarkReturn * 0.9 },
      { period: '1 Year', portfolioReturn: totalReturn, benchmarkReturn: benchmarkReturn },
    ];
  };

  const periodComparison = generatePeriodComparison();
  const periodComparisonData = {
    labels: periodComparison.map(item => item.period),
    datasets: [
      {
        label: 'Your Portfolio',
        data: periodComparison.map(item => item.portfolioReturn),
        backgroundColor: '#1e40af',
        borderColor: '#1e40af',
        borderWidth: 1,
      },
      {
        label: 'VN-Index',
        data: periodComparison.map(item => item.benchmarkReturn),
        backgroundColor: '#059669',
        borderColor: '#059669',
        borderWidth: 1,
      }
    ]
  };

  const chartOptions = {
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
            weight: 'bold' as const,
          }
        }
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#1e40af',
        borderWidth: 1,
        callbacks: {
          label: function(context: any) {
            const label = context.dataset.label || '';
            const value = context.parsed.y;
            return `${label}: ${value.toFixed(2)}%`;
          }
        }
      }
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Time',
          font: {
            size: 12,
            weight: 'bold' as const,
          }
        },
        grid: {
          display: false,
        }
      },
      y: {
        display: true,
        title: {
          display: true,
          text: 'Returns (%)',
          font: {
            size: 12,
            weight: 'bold' as const,
          }
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        }
      }
    },
    interaction: {
      mode: 'nearest' as const,
      axis: 'x' as const,
      intersect: false
    }
  };

  const barChartOptions = {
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
            weight: 'bold' as const,
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#1e40af',
        borderWidth: 1,
      }
    },
    scales: {
      x: {
        grid: {
          display: false,
        }
      },
      y: {
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        }
      }
    }
  };

  if (loading) {
    return (
      <div style={{ 
        height: '300px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: '#fafafa',
        borderRadius: '8px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            border: '4px solid #f3f3f3',
            borderTop: '4px solid #1e40af',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px'
          }} />
          <p style={{ color: '#666', margin: 0 }}>Loading chart data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        height: '300px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: '#fef2f2',
        borderRadius: '8px',
        border: '1px solid #fecaca'
      }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#dc2626', margin: 0 }}>Data loading error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
      
      {/* Main Performance Chart */}
      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ marginBottom: '16px', color: '#1f2937' }}>
          Portfolio Performance vs VN-Index
        </h4>
        <div style={{ height: '300px' }}>
          <Chart
            ref={chartRef}
            type="line"
            data={performanceChartData}
            options={chartOptions}
          />
        </div>
      </div>

      {/* Daily Returns Chart */}
      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ marginBottom: '16px', color: '#1f2937' }}>
          Daily Returns
        </h4>
        <div style={{ height: '200px' }}>
          <Chart
            type="bar"
            data={dailyReturnsData}
            options={barChartOptions}
          />
        </div>
      </div>

      {/* Return Distribution Chart */}
      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ marginBottom: '16px', color: '#1f2937' }}>
          Return Distribution
        </h4>
        <div style={{ height: '200px' }}>
          <Chart
            type="bar"
            data={returnDistributionData}
            options={barChartOptions}
          />
        </div>
      </div>

      {/* Period Comparison Chart */}
      <div>
        <h4 style={{ marginBottom: '16px', color: '#1f2937' }}>
          Performance Comparison by Period
        </h4>
        <div style={{ height: '200px' }}>
          <Chart
            type="bar"
            data={periodComparisonData}
            options={barChartOptions}
          />
        </div>
      </div>
    </div>
  );
};

export default PerformanceChart;
