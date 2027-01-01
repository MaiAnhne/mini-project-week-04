import { useState, useEffect } from "react";
export function useDebouncedValue(value: string, delay = 300) {
  const [term, setTerm] = useState(value);
  // Mỗi lần nhập sẽ hủy bộ hẹn giờ cũ, chỉ cập nhật giá trị sau khi người dùng ngừng gõ.
  useEffect(() => {
    const timer = setTimeout(() => setTerm(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return term;
}
