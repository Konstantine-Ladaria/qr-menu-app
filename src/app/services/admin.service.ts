import { Injectable, inject } from '@angular/core';
import { Firestore, doc, updateDoc } from '@angular/fire/firestore';
import { Storage, ref, uploadBytes, getDownloadURL } from '@angular/fire/storage';
import { MenuCategory, MenuItem, MenuVariant } from '../models/menu.model';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private firestore = inject(Firestore);
  private storage = inject(Storage);

  // 1. CORE: Save the entire menu tree
  async saveMenu(slug: string, menu: MenuCategory[]) {
    if (!slug) throw new Error('No active restaurant slug');
    const docRef = doc(this.firestore, 'restaurants', slug);
    await updateDoc(docRef, { menu });
  }

  // 2. IMAGE UPLOAD: Handles the raw storage logic
  async uploadDishImage(slug: string, file: File): Promise<string> {
    const uniqueName = `${Date.now()}_${file.name}`;
    const path = `restaurants/${slug}/products/${uniqueName}`;
    const storageRef = ref(this.storage, path);
    
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
  }

  // 3. FACTORY METHODS: Standardize "New" objects here
  // This ensures every new dish has the correct structure (LocalizedStrings, etc.)
  createEmptyCategory(): MenuCategory {
    return {
      categoryId: `cat_${Date.now()}`,
      name: { en: 'New Category', ka: '', ru: '' },
      items: []
    };
  }

  createEmptyDish(name: string): MenuItem {
    return {
      id: Date.now().toString(),
      name: { en: name, ka: name, ru: name },
      description: { en: '', ka: '', ru: '' },
      price: 0,
      currency: 'GEL',
      isAvailable: true,
      photoUrl: '',
      variants: [],
      tags: []
    };
  }

  createEmptyVariant(): MenuVariant {
    return {
      id: `v_${Date.now()}`,
      name: { en: '', ka: '', ru: '' }, // ✅ Correctly initialized
      price: 0
    };
  }
}