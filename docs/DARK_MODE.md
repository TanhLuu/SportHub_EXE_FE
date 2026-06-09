# Dark Mode System

Hệ thống Dark Mode được xây dựng với React Context API, TypeScript và Tailwind CSS.

## 📁 Cấu trúc

```
src/
├── shared/
│   ├── contexts/
│   │   └── ThemeContext.tsx          # Context quản lý theme
│   ├── hooks/
│   │   └── useTheme.ts               # Hook để sử dụng theme
│   └── components/
│       └── ThemeToggle.tsx           # Component toggle theme
```

## 🚀 Cách sử dụng

### 1. Setup trong App (đã cài đặt)

```tsx
// src/app/main.tsx
import { ThemeProvider } from "../shared/contexts/ThemeContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>
);
```

### 2. Sử dụng Hook useTheme

```tsx
import { useTheme } from "@/shared/hooks/useTheme";

function MyComponent() {
  const { theme, toggleTheme, setTheme } = useTheme();

  return (
    <div>
      <p>Current theme: {theme}</p>
      <button onClick={toggleTheme}>Toggle Theme</button>
      <button onClick={() => setTheme("dark")}>Set Dark</button>
      <button onClick={() => setTheme("light")}>Set Light</button>
    </div>
  );
}
```

### 3. Sử dụng ThemeToggle Component

```tsx
import ThemeToggle from "@/shared/components/ThemeToggle";

function Header() {
  return (
    <header>
      {/* Default variant - with text and icon */}
      <ThemeToggle />
      
      {/* Icon only variant */}
      <ThemeToggle variant="icon-only" />
      
      {/* Minimal variant */}
      <ThemeToggle variant="minimal" />
      
      {/* Custom className */}
      <ThemeToggle className="my-custom-class" />
    </header>
  );
}
```

## 🎨 Tailwind CSS Dark Mode

Sử dụng prefix `dark:` để style cho dark mode:

```tsx
<div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
  Content
</div>
```

### Ví dụ thực tế:

```tsx
// Button với dark mode
<button className="
  px-4 py-2 rounded-lg
  bg-blue-600 hover:bg-blue-700
  dark:bg-blue-500 dark:hover:bg-blue-600
  text-white
  transition-colors duration-200
">
  Click me
</button>

// Card với dark mode
<div className="
  bg-white dark:bg-slate-800
  border border-slate-200 dark:border-slate-700
  shadow-lg dark:shadow-slate-900/50
  rounded-xl p-6
">
  Card content
</div>

// Input với dark mode
<input className="
  w-full px-4 py-2 rounded-lg
  bg-white dark:bg-slate-700
  text-slate-900 dark:text-white
  border border-slate-300 dark:border-slate-600
  placeholder-slate-400 dark:placeholder-slate-500
  focus:ring-2 focus:ring-blue-500
" />
```

## ⚙️ Cấu hình

### Tailwind Config

```js
// tailwind.config.js
export default {
  darkMode: "class", // Sử dụng class-based dark mode
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  // ...
}
```

### HTML Script (ngăn flicker)

```html
<!-- index.html -->
<script>
  (function() {
    const theme = localStorage.getItem('theme') || 
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    }
  })();
</script>
```

## 🎯 Tính năng

- ✅ **Persistent**: Theme được lưu vào localStorage
- ✅ **System Preference**: Tự động detect preference từ OS
- ✅ **No Flicker**: Script trong HTML ngăn flicker khi load trang
- ✅ **Smooth Transitions**: Animations mượt mà khi chuyển theme
- ✅ **Type Safe**: Full TypeScript support
- ✅ **Accessible**: ARIA labels và semantic HTML
- ✅ **Responsive**: Hoạt động tốt trên mọi thiết bị
- ✅ **System Change Listener**: Tự động update khi user thay đổi system theme

## 🔧 API Reference

### ThemeContext

```typescript
interface ThemeContextType {
  theme: "light" | "dark";           // Current theme
  toggleTheme: () => void;           // Toggle between light/dark
  setTheme: (theme: Theme) => void;  // Set specific theme
}
```

### ThemeToggle Props

```typescript
interface ThemeToggleProps {
  variant?: "default" | "icon-only" | "minimal";
  className?: string;
}
```

## 💡 Tips

1. **Gradient backgrounds**: Sử dụng màu khác nhau cho dark mode
```tsx
<div className="
  bg-gradient-to-br from-blue-50 to-indigo-100
  dark:from-slate-900 dark:to-slate-800
">
```

2. **Shadows**: Dark mode cần shadows nhẹ hơn
```tsx
<div className="shadow-lg dark:shadow-slate-900/50">
```

3. **Transitions**: Thêm transitions cho smooth effect
```tsx
<div className="transition-colors duration-200">
```

4. **Testing**: Test cả light và dark mode
```bash
# Có thể toggle trong DevTools hoặc dùng ThemeToggle component
```

## 🐛 Troubleshooting

### Theme không persist sau refresh?
- Kiểm tra localStorage có hoạt động không
- Kiểm tra script trong index.html

### Flicker khi load trang?
- Đảm bảo script trong index.html chạy trước React
- Không có inline styles conflict

### Dark mode không apply?
- Check Tailwind config: `darkMode: "class"`
- Check ThemeProvider đã wrap App chưa
- Check class "dark" có được add vào `<html>` không

## 📝 License

MIT
