import { Injectable, inject } from '@angular/core';
import { Storage, ref, uploadBytes, getDownloadURL } from '@angular/fire/storage';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private storage = inject(Storage);

  /**
   * Uploads a file to: restaurants/{restaurantId}/photos/{timestamp}_{filename}
   */
  async uploadDishPhoto(file: File, restaurantId: string): Promise<string> {
    // 1. Clean the filename (remove spaces/special chars) to avoid URL issues
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.]/g, '_');

    // 2. Construct the exact path you created in console
    // Example: "restaurants/bonanza/photos/170992384_aperol_spritz.jpg"
    const filePath = `restaurants/${restaurantId}/photos/${Date.now()}_${cleanFileName}`;
    
    // 3. Create Reference
    const storageRef = ref(this.storage, filePath);
    
    // 4. Upload & Get URL
    const result = await uploadBytes(storageRef, file);
    return await getDownloadURL(result.ref);
  }
}