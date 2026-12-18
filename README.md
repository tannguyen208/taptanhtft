# Tập Tành TFT

Trang tiếng Việt để học và phân tích Đấu Trường Chân Lý (TFT). Bản dữ liệu hiện tại: Set 19, patch 19.2 và các thay đổi ngày 18/12/2026. Mục Flex có 10 đội, kèm mã Team Planner để nhập vào game.

## Chạy trên máy

Cần Node.js 20 trở lên.

```sh
npm ci
npm run check
npm run dev
```

Mở http://localhost:8765. Mã nguồn giao diện và dữ liệu đã xử lý nằm ở `index.html`, `js/`, `css/`, `db/`, `img/` và `vendor/`. Không cần chạy đồng bộ dữ liệu để mở phiên bản hiện tại.

Chỉ số trong phần Phân tích là kết quả mô hình ước lượng, không phải mô phỏng chính thức từ Riot. Mã Team Planner không chứa cấp sao, vị trí hoặc trang bị.

## Tài nguyên bên thứ ba

Đây là dự án cộng đồng, không liên kết với hay được tài trợ bởi Riot Games. Hình ảnh và nội dung TFT thuộc các chủ sở hữu tương ứng. Thư viện AON đi kèm theo giấy phép MIT tại [vendor/aon.LICENSE.txt](vendor/aon.LICENSE.txt). Việc repo có thể xem công khai không áp một giấy phép mới cho các tài nguyên được đi kèm.

