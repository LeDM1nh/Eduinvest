import React from 'react';
import { Table, Skeleton, Pagination, Button } from 'antd';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

interface AdminDataTableProps {
  data: any[];
  columns: {
    key: string;
    title: string;
    render?: (value: any, record: any) => React.ReactNode;
    sortable?: boolean;
    width?: number;
    align?: 'left' | 'center' | 'right';
  }[];
  loading?: boolean;
  pagination?: {
    current: number;
    total: number;
    pageSize: number;
    onChange: (page: number, pageSize?: number) => void;
  };
  onRowClick?: (record: any) => void;
  className?: string;
  rowKey?: string | ((record: any) => string);
  scroll?: { x?: number; y?: number };
  size?: 'small' | 'middle' | 'large';
}

const AdminDataTable: React.FC<AdminDataTableProps> = ({
  data,
  columns,
  loading = false,
  pagination,
  onRowClick,
  className = '',
  rowKey = 'id',
  scroll,
  size = 'middle'
}) => {
  const [sortConfig, setSortConfig] = React.useState<{
    key: string;
    direction: 'asc' | 'desc';
  } | null>(null);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: string) => {
    if (!sortConfig || sortConfig.key !== key) {
      return <ArrowUpDown size={14} style={{ color: '#d1d5db' }} />;
    }
    return sortConfig.direction === 'asc' 
      ? <ArrowUp size={14} style={{ color: '#1e40af' }} />
      : <ArrowDown size={14} style={{ color: '#1e40af' }} />;
  };

  const processedColumns = columns.map(column => {
    const isStudentColumn = column.key === 'student' || column.title === 'Student' || column.title === 'Stock Symbol';
    const shouldCenterTitle = !isStudentColumn;
    
    return {
      ...column,
      title: (
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '4px',
          justifyContent: shouldCenterTitle ? 'center' : 'flex-start'
        }}>
          <span>{column.title}</span>
          {column.sortable && (
            <Button
              type="text"
              size="small"
              icon={getSortIcon(column.key)}
              onClick={() => handleSort(column.key)}
              style={{ 
                padding: '0', 
                height: 'auto',
                minWidth: 'auto'
              }}
            />
          )}
        </div>
      ),
      align: column.align || 'left',
      width: column.width,
      onCell: () => ({
        style: { 
          padding: size === 'small' ? '8px 12px' : size === 'large' ? '16px 20px' : '12px 16px'
        }
      }),
      // Ensure render function is preserved
      render: column.render
    };
  });

  const sortedData = React.useMemo(() => {
    if (!sortConfig) return data;
    
    return [...data].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      
      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [data, sortConfig]);

  const LoadingSkeleton = () => (
    <div style={{ padding: '16px' }}>
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} style={{ marginBottom: '12px' }}>
          <Skeleton.Input active style={{ width: '100%', height: '20px' }} />
        </div>
      ))}
    </div>
  );

  return (
    <div className={`admin-data-table-container ${className}`}>
      <Table
        dataSource={loading ? [] : sortedData}
        columns={processedColumns}
        loading={loading}
        pagination={false}
        rowKey={rowKey}
        scroll={scroll}
        size={size}
        onRow={(record) => ({
          onClick: onRowClick ? () => onRowClick(record) : undefined,
          style: {
            cursor: onRowClick ? 'pointer' : 'default',
            transition: 'background-color 0.2s ease'
          }
        })}
        style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          overflow: 'hidden'
        }}
        className="admin-data-table"
      />
      
      {loading && <LoadingSkeleton />}
      
      {pagination && !loading && (
        <div style={{ 
          marginTop: '16px', 
          display: 'flex', 
          justifyContent: 'flex-end',
          padding: '0 16px 16px 0'
        }}>
          <Pagination
            current={pagination.current}
            total={pagination.total}
            pageSize={pagination.pageSize}
            onChange={pagination.onChange}
            showSizeChanger={false}
            showQuickJumper={false}
            showTotal={(total, range) => 
              `${range[0]}-${range[1]} of ${total} items`
            }
            size="small"
          />
        </div>
      )}
    </div>
  );
};

export default AdminDataTable;
