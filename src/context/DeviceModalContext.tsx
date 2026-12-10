'use client';

import React, { createContext, useContext, useState } from 'react';
import { Product } from '@/types';
import { getConditionLabel, getSpecificationEntries } from '@/lib/products';

export interface DeviceDetailItem {
  id: number | string;
  reference: string;
  title: string;
  grade?: string;
  specs?: string;
  price: number;
  quantity?: number;
  image?: string;
  images?: string[];
  description?: string;
  included_items?: string;
  rating?: number;
  bidding?: boolean;
  category?: string;
  specifications?: Record<string, string> | string;
}

interface DeviceModalContextType {
  selectedDevice: DeviceDetailItem | null;
  isOpen: boolean;
  openDeviceModal: (device: DeviceDetailItem | Product) => void;
  closeDeviceModal: () => void;
}

const DeviceModalContext = createContext<DeviceModalContextType | undefined>(undefined);

export const DeviceModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedDevice, setSelectedDevice] = useState<DeviceDetailItem | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const openDeviceModal = (device: DeviceDetailItem | Product) => {
    // Normalize Product or FeaturedDeviceItem
    const priceNum = typeof device.price === 'string' ? parseFloat(device.price) : Number(device.price);
    
    // Gather multiple images
    const rawImages = (device as Product).images?.map((i) => i.image_url) || (device as DeviceDetailItem).images || [];
    const mainImg = (device as Product).main_image_url || (device as DeviceDetailItem).image || '/images/prod_iphone_14_pro.jpg';
    
    const allImages = rawImages.length > 0 ? rawImages : [mainImg];

    const normalized: DeviceDetailItem = {
      id: device.id,
      reference: device.reference,
      title: device.title,
      grade: getConditionLabel(device),
      specs: getSpecificationEntries(device.specifications).map((entry) => `${entry.label}: ${entry.value}`).join(' • '),
      price: priceNum || 0,
      quantity: Number((device as Product).quantity),
      image: mainImg,
      images: allImages,
      description: (device as Product).description || 'Carefully selected product, tested and ready for you in Nigeria. Includes diagnostic certification and verified authentic hardware components.',
      included_items: (device as Product).included_items,
      rating: (device as Product).current_rating || 4.9,
      bidding: (device as Product).bidding,
      category: (device as Product).category?.name || 'Electronics',
      specifications: device.specifications,
    };

    setSelectedDevice(normalized);
    setIsOpen(true);
  };

  const closeDeviceModal = () => {
    setIsOpen(false);
  };

  return (
    <DeviceModalContext.Provider
      value={{
        selectedDevice,
        isOpen,
        openDeviceModal,
        closeDeviceModal,
      }}
    >
      {children}
    </DeviceModalContext.Provider>
  );
};

export const useDeviceModal = () => {
  const context = useContext(DeviceModalContext);
  if (!context) {
    throw new Error('useDeviceModal must be used within a DeviceModalProvider');
  }
  return context;
};
