# Portfolio của Nguyen Hung Quang

Website tĩnh viết bằng HTML và CSS. Không cần cài đặt gì, mở `index.html` bằng trình duyệt là xem được.

## Cấu trúc

| Đường dẫn | Nội dung |
| --- | --- |
| `index.html` | Trang chủ: giới thiệu, dự án, kinh nghiệm, liên hệ |
| `work/` | Mỗi dự án là một trang riêng |
| `assets/css/style.css` | Màu, font, bố cục của toàn site |
| `assets/img/` | Hình ảnh |
| `assets/docs/` | CV dạng PDF |

## Việc cần làm trước khi công khai

1. Mở `index.html`, tìm `TODO` và thay email, link LinkedIn.
2. Bỏ CV vào `assets/docs/cv.pdf`, rồi xoá dấu `<!--` và `-->` quanh dòng link CV.
3. Bỏ hình dự án vào `assets/img/`, rồi mở khối `IMAGES` trong từng trang ở `work/`.
4. Kiểm tra lại số liệu và ngày tháng.

## Thêm một dự án mới

1. Nhân bản một file trong `work/`, đổi tên, ví dụ `work/ten-du-an.html`, rồi sửa nội dung.
2. Trong `index.html`, copy một khối `<a class="band ...">` và trỏ link về file mới.
3. Chọn màu bằng class `mai`, `shutter` hoặc `thanhlong`. Muốn thêm màu thì khai báo ở đầu `style.css`.

## Đưa website lên mạng bằng GitHub Pages

1. Vào Settings, chọn Pages.
2. Ở mục Source chọn "Deploy from a branch", branch `main`, thư mục `/ (root)`, rồi bấm Save.
3. Sau khoảng một đến hai phút, địa chỉ website sẽ hiện ngay trên trang đó.

Với tài khoản GitHub miễn phí, repo phải ở chế độ Public thì Pages mới hoạt động.

## Font

Bitter và Fira Sans, giấy phép SIL Open Font License 1.1 (https://openfontlicense.org).
