# Portfolio của Nguyen Hung Quang

Nội dung nằm trong `content/`, giao diện nằm trong `src/`. Mỗi lần bạn lưu thay đổi trên GitHub, website tự cập nhật.

| Muốn sửa | Mở file |
| --- | --- |
| Câu mở đầu, kỹ năng, kinh nghiệm, liên hệ | `content/site.json` |
| Ba nhóm, con số và thứ tự dự án | `categories` trong `content/site.json` |
| Một dự án | `content/projects/<tên>.json` |
| Màu | `:root` ở đầu `src/style.css` |
| Nền chuyển sắc, độ mờ và viền của kính | `:root` ở đầu `src/glass.css` |
| Font, bố cục | `src/style.css` |
| Chuyển động | `src/motion.css` và `src/motion.js` |
| Hiệu ứng theo chuột, cánh mai | `src/play.js`, chỉnh số ở đầu file |
| Logo của các bên | thả file vào `public/img/logos/` |
| Nền chữ Q tương tác | `src/field.js`, chỉnh số ở đầu file |
| Hình minh họa động | `art.mjs` |
| Hình ảnh | `public/img/` |
| Bài làm của từng cuộc thi | thả file vào `public/work/` |
| CV | `public/docs/` |

## Việc hay làm

**Đổi ảnh chân dung:** thay `public/img/quang.jpg` bằng ảnh dọc tỉ lệ 4:5, rộng khoảng 880 px. Mô tả ảnh nằm ở `portrait` trong `content/site.json`.

**Thêm link video:** trong file của dự án (ví dụ `content/projects/dragon-capital.json`), sửa `url` trong mục `video`. Link Google Drive hoặc YouTube đều được, nhưng phải mở được khi không đăng nhập.

**Thêm LinkedIn hoặc CV:** trong `content/site.json`, điền `linkedin`, và điền `cv` là `docs/cv.pdf` sau khi tải CV lên `public/docs/cv.pdf`. Ô nào để trống thì không hiện.

**Thêm hình vào dự án:** tải hình lên `public/img/`, rồi thêm vào `images` của dự án:

```json
"images": [{ "file": "ten-hinh.jpg", "alt": "Mô tả hình", "caption": "Chú thích" }]
```

**Thêm logo:** thả file vào `public/img/logos/` với đúng tên trong `logos` của dự án, ví dụ `savills.svg`. Nhận `svg`, `png`, `webp`, `jpg`. Logo tự hiện ở trang chủ, trang nhóm và trang dự án. Chưa có file thì hiện tên bằng chữ ở phần Brands. Chiều cao từng logo nằm ở `content/logos.json`, chọn sao cho các logo nặng ngang nhau. Nên dùng nền trong suốt.

**Con số ở trang chủ:** mỗi số có `figure`, `label` và `context` trong `categories`. Kết quả các cuộc thi nằm ở `award` trong file dự án.

**Kính Q:** nội dung nằm ở `hero.lens` trong `content/site.json`.

**Phần Brands:** sửa `brands` trong `content/site.json`. `tie` là dòng chữ nhỏ dưới tên.

**Năng lực, công cụ, timeline:** sửa `capabilities`, `tools` và `timeline` trong `content/site.json`. Trong timeline, `from` và `to` là tháng để vẽ thanh, `at` là tháng để vẽ chấm, `when` là chữ hiện ra.

**Thẻ dự án:** mọi thẻ đi theo một thứ tự. Trong file dự án, `role` là vai trò hoặc trọng tâm, `question` là câu hỏi, `figure` và `title` là kết quả chính, `label` là bối cảnh, `status` là trạng thái nếu cuộc thi còn diễn ra.

**Các mục của một case study:** sửa `chapters` trong file dự án. `text` là đoạn văn, `points` là gạch đầu dòng. Tên và thứ tự các mục nằm ở `chapters` trong `content/site.json`. Dự án cần thứ tự riêng thì thêm `plan`, như `peaking-point.json`. Mục chưa có nội dung thì không hiện, và dự án cần ít nhất ba mục mới có trang riêng. `steps` là các vòng thi, `sources` là nguồn của số liệu bên ngoài. `need` là câu hỏi còn chờ trả lời, chỉ hiện khi dựng web bằng `DRAFT=1 node build.mjs`.

**Thông tin đầu trang dự án:** sửa `facts`. **Con số của dự án:** sửa `numbers`, trong đó `chapter` là mục mà con số dẫn tới, `main` là kết quả chính.

**Năng lực và dòng thời gian:** sửa `capabilities` và `timeline` trong `content/site.json`.

**Bằng chứng của từng dự án ("Inside the work"):** thả ảnh `.jpg` vào `public/work/`, rồi thêm tên file và chú thích vào `work` trong file dự án. `stages` là các bước làm việc theo thứ tự, mỗi bước có `name`, `text` và `items`. Các trang tự xếp thành carousel, tên bước là nút nhảy tới bước đó. Có bài đầy đủ thì đặt tên `<slug>.pdf`, nút mở bài tự hiện. Trước khi thả, xóa tên, mã số sinh viên, số điện thoại, email của người khác và số liệu nội bộ của công ty.

**Giấy chứng nhận:** `recognition` trong file dự án, gồm `file` (ảnh trong `public/work/`), `text` và `note`. Mục Recognition tự hiện ngay sau phần bằng chứng.

**Bài viết chọn lọc:** sửa `articles` trong `content/projects/savills.json`.

**Thêm dự án:** nhân bản một file trong `content/projects/`, đổi `slug`, `order` và nội dung, rồi thêm `slug` đó vào `projects` của một nhóm trong `categories`. Dự án tự lấy màu của nhóm. Hình có sẵn (`art`): `eye`, `search`, `brief`, `pulse`, `travel`, `route`, `ask`, `podium`, `house`, `slice`.

**Quy ước chữ:** tiếng Anh kiểu Anh, ngày viết như `Jun–Sep 2026`, giải thưởng viết hoa như `Top 5 Finalist`.

## Đưa lên mạng

Trong Settings, chọn Pages, ở mục Source chọn **GitHub Actions**. Tài khoản GitHub miễn phí cần để repo ở chế độ Public.

## Sửa bằng VS Code

Cần cài một lần: Git, Node.js (bản LTS) và extension **Live Server** trong VS Code.

1. Mở thư mục này trong VS Code, vào Terminal, chạy `npm run watch`. Mỗi lần bạn lưu file, website được dựng lại vào thư mục `dist/`.
2. Bấm chuột phải vào `dist/index.html`, chọn **Open with Live Server** để xem.
3. Xong thì vào Source Control, viết một dòng mô tả, bấm **Commit** rồi **Sync Changes** để đưa lên GitHub.

Đừng sửa trong `dist/`, vì thư mục này bị ghi đè mỗi lần dựng lại.

## Font

Google Sans, tải từ Google Fonts, giấy phép SIL Open Font License 1.1.

## Thống kê lượt xem

Mã Google nằm ở `analytics` trong `content/site.json`, để trống là tắt. Phần xử lý nằm trong `src/track.js`. Chỉ đếm trên website đã công khai và chỉ khi người xem bấm **Accept**; bấm **×** là không đếm.
