# 📈 **API Lịch Sử Giao Dịch - Tài Liệu Tích Hợp Frontend**

## 🎯 **Tổng Quan**
API này cho phép học sinh xem lịch sử giao dịch của chính mình, bao gồm các giao dịch mua/bán cổ phiếu với đầy đủ thông tin chi tiết như giá, khối lượng, phí giao dịch và trạng thái.

---

## 📊 **API Endpoint**

### **GET** `/api/trading/history`

**Mô tả**: Lấy lịch sử giao dịch của người dùng hiện tại

**URL**: `http://localhost:8000/api/trading/history`

**Authentication**: **Yêu cầu JWT Token** (Protected API)

**Method**: `GET`

**Headers**:
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

---

## 🔧 **Tham Số Query**

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|---------|------|----------|----------|-------|
| `page` | number | ❌ | `1` | Số trang (bắt đầu từ 1) |
| `limit` | number | ❌ | `20` | Số bản ghi mỗi trang (1-100) |
| `type` | enum | ❌ | - | Loại giao dịch: `BUY`, `SELL` |
| `stockSymbol` | string | ❌ | - | Mã cổ phiếu (VD: GAS, VIC, VHM) |
| `from` | string | ❌ | - | Ngày bắt đầu (format: YYYY-MM-DD) |
| `to` | string | ❌ | - | Ngày kết thúc (format: YYYY-MM-DD) |

### **Chi tiết tham số:**

#### `type` (enum)
- `BUY`: Chỉ lấy giao dịch mua
- `SELL`: Chỉ lấy giao dịch bán
- Không truyền: Lấy tất cả giao dịch

#### `page` & `limit` (pagination)
- **page**: Bắt đầu từ 1
- **limit**: Tối thiểu 1, tối đa 100
- **Mặc định**: page=1, limit=20

---

## 📝 **Ví Dụ Request**

### 1. **Lấy 20 giao dịch gần nhất (mặc định)**
```http
GET /api/trading/history
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 2. **Lấy 10 giao dịch gần nhất**
```http
GET /api/trading/history?limit=10
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. **Lấy chỉ giao dịch mua**
```http
GET /api/trading/history?type=BUY
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. **Lấy giao dịch của cổ phiếu GAS**
```http
GET /api/trading/history?stockSymbol=GAS
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 5. **Lấy giao dịch theo khoảng thời gian**
```http
GET /api/trading/history?from=2024-01-01&to=2024-01-31
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 6. **Lấy trang 2 với 10 bản ghi**
```http
GET /api/trading/history?page=2&limit=10
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 7. **Kết hợp nhiều filter**
```http
GET /api/trading/history?type=BUY&stockSymbol=GAS&from=2024-01-01&limit=5
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📊 **Response Format**

### **Success Response (200)**

```json
{
  "data": [
    {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "stockId": "63550031-673d-45fd-ab2b-2a434a31c043",
      "stockSymbol": "GAS",
      "stockName": "Tổng Công ty Khí Việt Nam",
      "transactionType": "BUY",
      "quantity": 100,
      "price": 89000,
      "totalAmount": 8900000,
      "tradingFee": 8900,
      "netAmount": 8908900,
      "transactionDate": "2024-01-15T10:30:00.000Z",
      "status": "COMPLETED"
    },
    {
      "id": "123e4567-e89b-12d3-a456-426614174001",
      "stockId": "63550031-673d-45fd-ab2b-2a434a31c043",
      "stockSymbol": "GAS",
      "stockName": "Tổng Công ty Khí Việt Nam",
      "transactionType": "SELL",
      "quantity": 50,
      "price": 92000,
      "totalAmount": 4600000,
      "tradingFee": 4600,
      "netAmount": 4595400,
      "transactionDate": "2024-01-14T14:20:00.000Z",
      "status": "COMPLETED"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 25,
    "totalPages": 2
  }
}
```

### **Response Fields**

| Field | Kiểu | Mô tả |
|-------|------|-------|
| `id` | string | UUID của giao dịch |
| `stockId` | string | UUID của cổ phiếu |
| `stockSymbol` | string | Mã cổ phiếu (VD: GAS) |
| `stockName` | string | Tên công ty |
| `transactionType` | string | Loại giao dịch: `BUY` hoặc `SELL` |
| `quantity` | number | Số lượng cổ phiếu |
| `price` | number | Giá giao dịch (VND) |
| `totalAmount` | number | Tổng giá trị (quantity × price) |
| `tradingFee` | number | Phí giao dịch (VND) |
| `netAmount` | number | Số tiền thực tế (totalAmount ± tradingFee) |
| `transactionDate` | string | Thời gian giao dịch (ISO 8601) |
| `status` | string | Trạng thái: `COMPLETED`, `PENDING`, `FAILED` |

### **Pagination Fields**

| Field | Kiểu | Mô tả |
|-------|------|-------|
| `page` | number | Trang hiện tại |
| `limit` | number | Số bản ghi mỗi trang |
| `total` | number | Tổng số bản ghi |
| `totalPages` | number | Tổng số trang |

---

## ❌ **Error Responses**

### **401 - Unauthorized**
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### **400 - Bad Request**
```json
{
  "statusCode": 400,
  "message": [
    "limit must not be greater than 100",
    "limit must not be less than 1"
  ],
  "error": "Bad Request"
}
```

### **500 - Internal Server Error**
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

---

## 💻 **Frontend Integration Guide**

### **1. JavaScript/TypeScript Example**

```typescript
interface Transaction {
  id: string;
  stockId: string;
  stockSymbol: string;
  stockName: string;
  transactionType: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  totalAmount: number;
  tradingFee: number;
  netAmount: number;
  transactionDate: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
}

interface TradingHistoryResponse {
  data: Transaction[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface TradingHistoryOptions {
  page?: number;
  limit?: number;
  type?: 'BUY' | 'SELL';
  stockSymbol?: string;
  from?: string;
  to?: string;
}

// Fetch trading history
async function fetchTradingHistory(
  token: string,
  options: TradingHistoryOptions = {}
): Promise<TradingHistoryResponse> {
  const params = new URLSearchParams();
  
  if (options.page) params.append('page', options.page.toString());
  if (options.limit) params.append('limit', options.limit.toString());
  if (options.type) params.append('type', options.type);
  if (options.stockSymbol) params.append('stockSymbol', options.stockSymbol);
  if (options.from) params.append('from', options.from);
  if (options.to) params.append('to', options.to);

  const response = await fetch(
    `http://localhost:8000/api/trading/history?${params}`,
    {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );
  
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized - Please login again');
    }
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response.json();
}

// Usage examples
async function loadTradingHistory(token: string) {
  try {
    // Load first page with 20 records
    const history = await fetchTradingHistory(token);
    
    // Load only BUY transactions
    const buyHistory = await fetchTradingHistory(token, { type: 'BUY' });
    
    // Load specific stock transactions
    const gasHistory = await fetchTradingHistory(token, { 
      stockSymbol: 'GAS',
      limit: 10 
    });
    
    // Load transactions from January 2024
    const januaryHistory = await fetchTradingHistory(token, {
      from: '2024-01-01',
      to: '2024-01-31'
    });
    
    console.log('Trading history:', history);
  } catch (error) {
    console.error('Error fetching trading history:', error);
  }
}
```

### **2. React Hook Example**

```typescript
import { useState, useEffect } from 'react';

interface UseTradingHistoryOptions {
  page?: number;
  limit?: number;
  type?: 'BUY' | 'SELL';
  stockSymbol?: string;
  from?: string;
  to?: string;
}

interface UseTradingHistoryReturn {
  data: Transaction[] | null;
  pagination: any;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  loadMore: () => void;
  hasMore: boolean;
}

function useTradingHistory(
  token: string,
  options: UseTradingHistoryOptions = {}
): UseTradingHistoryReturn {
  const [data, setData] = useState<Transaction[] | null>(null);
  const [pagination, setPagination] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async (page: number = 1, append: boolean = false) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetchTradingHistory(token, { ...options, page });
      
      if (append && data) {
        setData([...data, ...response.data]);
      } else {
        setData(response.data);
      }
      setPagination(response.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => {
    fetchData(1, false);
  };

  const loadMore = () => {
    if (pagination && pagination.page < pagination.totalPages) {
      fetchData(pagination.page + 1, true);
    }
  };

  useEffect(() => {
    fetchData(1, false);
  }, [token, options.type, options.stockSymbol, options.from, options.to]);

  const hasMore = pagination ? pagination.page < pagination.totalPages : false;

  return {
    data,
    pagination,
    loading,
    error,
    refetch,
    loadMore,
    hasMore
  };
}

// Usage in component
function TradingHistoryTable({ token }: { token: string }) {
  const { 
    data, 
    pagination, 
    loading, 
    error, 
    refetch, 
    loadMore, 
    hasMore 
  } = useTradingHistory(token, { limit: 10 });

  const [filterType, setFilterType] = useState<'BUY' | 'SELL' | undefined>();
  const [filterStock, setFilterStock] = useState<string>('');

  if (loading && !data) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!data) return <div>No data</div>;

  return (
    <div>
      {/* Filters */}
      <div style={{ marginBottom: '20px' }}>
        <select 
          value={filterType || ''} 
          onChange={(e) => setFilterType(e.target.value as any)}
        >
          <option value="">All Transactions</option>
          <option value="BUY">Buy Only</option>
          <option value="SELL">Sell Only</option>
        </select>
        
        <input
          type="text"
          placeholder="Stock Symbol"
          value={filterStock}
          onChange={(e) => setFilterStock(e.target.value)}
        />
        
        <button onClick={refetch}>Apply Filters</button>
      </div>

      {/* Table */}
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Stock</th>
            <th>Type</th>
            <th>Quantity</th>
            <th>Price</th>
            <th>Total</th>
            <th>Fee</th>
            <th>Net Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {data.map(transaction => (
            <tr key={transaction.id}>
              <td>{new Date(transaction.transactionDate).toLocaleDateString()}</td>
              <td>{transaction.stockSymbol}</td>
              <td>
                <span style={{ 
                  color: transaction.transactionType === 'BUY' ? 'green' : 'red' 
                }}>
                  {transaction.transactionType}
                </span>
              </td>
              <td>{transaction.quantity.toLocaleString()}</td>
              <td>{transaction.price.toLocaleString('vi-VN')} VND</td>
              <td>{transaction.totalAmount.toLocaleString('vi-VN')} VND</td>
              <td>{transaction.tradingFee.toLocaleString('vi-VN')} VND</td>
              <td>{transaction.netAmount.toLocaleString('vi-VN')} VND</td>
              <td>
                <span style={{ 
                  color: transaction.status === 'COMPLETED' ? 'green' : 'orange' 
                }}>
                  {transaction.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      {pagination && (
        <div style={{ marginTop: '20px' }}>
          <p>
            Page {pagination.page} of {pagination.totalPages} 
            ({pagination.total} total transactions)
          </p>
          
          {hasMore && (
            <button onClick={loadMore}>Load More</button>
          )}
        </div>
      )}
    </div>
  );
}
```

### **3. Vue.js Composition API Example**

```typescript
import { ref, computed, watch } from 'vue';

export function useTradingHistory(token: string, options = {}) {
  const data = ref([]);
  const pagination = ref(null);
  const loading = ref(false);
  const error = ref(null);

  const fetchData = async (page = 1) => {
    try {
      loading.value = true;
      error.value = null;
      
      const response = await fetchTradingHistory(token, { ...options, page });
      data.value = response.data;
      pagination.value = response.pagination;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  const hasMore = computed(() => {
    return pagination.value && 
           pagination.value.page < pagination.value.totalPages;
  });

  watch(options, () => {
    fetchData(1);
  }, { deep: true });

  return {
    data,
    pagination,
    loading,
    error,
    fetchData,
    hasMore
  };
}
```

---

## 🧪 **Testing**

### **Test Cases**

```typescript
// Test với Postman hoặc Jest
describe('Trading History API', () => {
  const baseUrl = 'http://localhost:8000/api/trading/history';
  const token = 'valid_jwt_token';
  
  test('GET /history - should return trading history', async () => {
    const response = await fetch(baseUrl, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.data).toBeDefined();
    expect(data.pagination).toBeDefined();
    expect(Array.isArray(data.data)).toBe(true);
  });
  
  test('GET /history?type=BUY - should filter by transaction type', async () => {
    const response = await fetch(`${baseUrl}?type=BUY`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    
    expect(response.status).toBe(200);
    data.data.forEach(transaction => {
      expect(transaction.transactionType).toBe('BUY');
    });
  });
  
  test('GET /history without token - should return 401', async () => {
    const response = await fetch(baseUrl);
    expect(response.status).toBe(401);
  });
});
```

---

## 📋 **Business Logic**

### **Tính phí giao dịch:**
- **Phí mua**: `totalAmount × 0.1%` (thêm vào số tiền phải trả)
- **Phí bán**: `totalAmount × 0.1%` (trừ từ số tiền nhận được)
- **Net Amount**:
  - **BUY**: `totalAmount + tradingFee`
  - **SELL**: `totalAmount - tradingFee`

### **Trạng thái giao dịch:**
- `COMPLETED`: Giao dịch hoàn thành
- `PENDING`: Giao dịch đang chờ xử lý
- `FAILED`: Giao dịch thất bại

---

## ⚠️ **Lưu Ý Quan Trọng**

1. **Authentication**: Luôn cần JWT token hợp lệ
2. **User Isolation**: Chỉ xem được giao dịch của chính mình
3. **Pagination**: Sử dụng phân trang để tối ưu performance
4. **Error Handling**: Xử lý 401 để redirect đến trang login
5. **Date Format**: Tất cả ngày tháng theo format ISO 8601
6. **Currency**: Tất cả số tiền tính bằng VND
7. **Rate Limiting**: API có thể có giới hạn số request

---

## 🔗 **Related APIs**

- **Buy Stock**: `POST /api/trading/buy` - Mua cổ phiếu
- **Sell Stock**: `POST /api/trading/sell` - Bán cổ phiếu
- **Portfolio**: `GET /api/portfolio` - Xem danh mục đầu tư
- **Balance**: `GET /api/balance` - Xem số dư tài khoản

---

**📞 Hỗ trợ**: Liên hệ team backend nếu cần hỗ trợ tích hợp hoặc có câu hỏi về API.
