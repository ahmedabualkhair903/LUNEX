
"use client";

import { useEffect } from "react";
import { useAppSelector } from "@/store/hooks";
import { selectStoreSettings } from "@/features/storeSettings/storeSettingsSlice";

export default function StoreMetadata() {
  const { storeName } = useAppSelector(selectStoreSettings);

  useEffect(() => {
    document.title = `${storeName} | متجر إلكتروني`;
  }, [storeName]);

  return null;
}
