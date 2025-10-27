# Backend API Requirements - Ranking & Comparison

## API Endpoint: `/analysis/ranking`

## Missing Fields in `personalRanking` Object

Hiện tại API trả về `null` cho các trường sau, cần bổ sung:

### 1. `overallRank` (integer)
- **Mô tả**: Xếp hạng tổng thể của học viên trong toàn bộ hệ thống
- **Ví dụ**: `15` (hạng 15)
- **Logic**: Sắp xếp tất cả học viên theo điểm tổng thể từ cao xuống thấp

### 2. `percentile` (integer)
- **Mô tả**: Phần trăm học viên mà người này vượt trội hơn
- **Ví dụ**: `85` (tốt hơn 85% học viên)
- **Công thức**: `((totalStudents - rank + 1) / totalStudents) * 100`

### 3. `overallScore` (float)
- **Mô tả**: Điểm tổng thể của học viên (0-100)
- **Ví dụ**: `72.5`
- **Gợi ý tính toán**: Hiệu suất đầu tư (40%) + Kỹ năng phân tích (30%) + Quản lý rủi ro (20%) + Tần suất học tập (10%)

## Expected Response Format

```json
{
  "personalRanking": {
    "overallRank": 15,        // Thay vì null
    "percentile": 85,         // Thay vì null  
    "overallScore": 72.5,     // Thay vì null
    "riskLevel": "Aggressive",
    "investmentStyle": "Balanced"
  },
  "classComparison": {
    "classAverage": 65.2,
    "yourScore": 72.5,
    "outperformance": 7.3,
    "ranking": 3,
    "totalStudents": 25
  },
  "benchmarkComparison": {
    "yourPerformance": -135.28,
    "vnIndex": 8.3,
    "outperformance": -143.58,
    "riskAdjustedReturn": -135.28
  },
  "peerComparison": {
    "similarInvestors": {
      "count": 0,
      "averageScore": 0,
      "yourRank": 1
    }
  },
  "achievements": {
    "badges": [...],
    "milestones": [...]
  }
}
```

## Notes
- Cần tính toán real-time hoặc cập nhật định kỳ
- Đảm bảo tính nhất quán giữa `overallRank` và `percentile`
- Có thể thêm `lastUpdated` timestamp nếu cần
