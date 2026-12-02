import { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';

// Stack ของ handler สำหรับปุ่ม/gesture ย้อนกลับของ Android
// handler ที่ register ล่าสุดจะถูกเรียกก่อน (เช่น รูปขยาย → โน้ต → หน้าแรก)
const stack = [];

export function runBackHandler() {
  for (let i = stack.length - 1; i >= 0; i--) {
    if (stack[i].current?.() !== false) return true;
  }
  return false;
}

let installed = false;
export function installBackButton() {
  if (installed || !Capacitor.isNativePlatform()) return;
  installed = true;
  CapApp.addListener('backButton', () => {
    if (!runBackHandler()) CapApp.minimizeApp();
  });
}

// ลงทะเบียน handler ขณะ active — handler คืน false ถ้าไม่ได้จัดการ (ส่งต่อให้ตัวล่างกว่า)
export function useBackHandler(active, handler) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!active) return;
    const entry = { current: () => ref.current?.() };
    stack.push(entry);
    return () => {
      const i = stack.indexOf(entry);
      if (i >= 0) stack.splice(i, 1);
    };
  }, [active]);
}
