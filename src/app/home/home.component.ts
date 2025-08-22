import { Component, OnInit, OnDestroy, HostListener, ViewChild, ElementRef } from '@angular/core';

interface MenuItem {
  id: number;
  name: string;
  price: string;
  description: string;
  image: string;
  category: string;
  available: boolean;
}

interface CarouselState {
  rotation: number;
  currentIndex: number;
  translateX: number;
  isDragging: boolean;
  startX: number;
  startTranslateX: number;
  momentum: number;
  lastMoveTime: number;
  velocity: number;
  isAnimating: boolean;
}

interface ContactForm {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface TouchInfo {
  startX: number;
  startY: number;
  startTime: number;
  lastX: number;
  lastY: number;
  lastTime: number;
  isVerticalScroll: boolean;
}
interface Video {
  id: number;
  title: string;
  description: string;
  url: string;
  thumbnail: string;
  isPlaying?: boolean;
}

interface Photo {
  id: number;
  title: string;
  description: string;
  category: string;
  url: string;
}


@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, OnDestroy {
  
  @ViewChild('carousel1', { static: false }) carousel1!: ElementRef;
  @ViewChild('carousel2', { static: false }) carousel2!: ElementRef;
  @ViewChild('carousel3', { static: false }) carousel3!: ElementRef;

  // Component State
  statusText: string = 'Featured Menu Collections';
  showScrollTop: boolean = false;
  isSubmitting: boolean = false;
  autoRotateInterval: any = null;


  // Touch handling
  private touchStartX: number = 0;
  private touchEndX: number = 0;
  private touchStartXPerRow: number[] = [0, 0, 0];
  
  private readonly SWIPE_THRESHOLD = 50; // Minimum distance for swipe
  private readonly VELOCITY_THRESHOLD = 0.3; // Minimum velocity for swipe
  private readonly RESISTANCE_FACTOR = 0.3; // Boundary resistance
  private readonly SNAP_BACK_DURATION = 300; // Animation duration

  // Carousel configuration
  visibleItems: number = 3;
  itemWidth: number = 320; // Adjust based on your CSS

  // Initialize carousel states with new properties
  carouselStates: CarouselState[] = [
    {
      currentIndex: 0,
      translateX: 0,
      isDragging: false,
      startX: 0,
      startTranslateX: 0,
      momentum: 0,
      lastMoveTime: 0,
      velocity: 0,
      rotation: 0,
      isAnimating: false
    },
    {
      currentIndex: 0,
      translateX: 0,
      isDragging: false,
      startX: 0,
      startTranslateX: 0,
      momentum: 0,
      lastMoveTime: 0,
      velocity: 0,
      rotation: 0,
      isAnimating: false
    },
    {
      currentIndex: 0,
      translateX: 0,
      isDragging: false,
      startX: 0,
      startTranslateX: 0,
      momentum: 0,
      lastMoveTime: 0,
      velocity: 0,
      rotation: 0,
      isAnimating: false
    }
  ];

  private touchInfo: TouchInfo = { 
    startX: 0, 
    startY: 0, 
    startTime: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    isVerticalScroll: false
  };

  // Contact form
  contactForm: ContactForm = {
    name: '',
    email: '',
    subject: '',
    message: ''
  };

  // Menu data
  mainDishes: MenuItem[] = [
    {
      id: 1,
      name: 'salade',
      price: '$15.99',
      description: 'Fresh tomatoes, mozzarella, basil',
      image: 'assets/images/salade2.png',
      category: '35% off',
      available: true
    },
    {
      id: 2,
      name: 'Burger ',
      price: '$18.99',
      description: 'Wagyu beef, truffle mayo, arugula',
      image: 'assets/images/Burger.png',
      category: 'Main',
      available: true
    },
    {
      id: 3,
      name: 'wrap',
      price: '$16.99',
      description: 'Creamy sauce, pancetta, parmesan',
      image: 'assets/images/wrap.png',
      category: 'Main',
      available: true
    },
    {
      id: 4,
      name: 'curry',
      price: '$22.99',
      description: 'Fresh Atlantic salmon, herbs',
      image: 'assets/images/curry.png',
      category: 'Main',
      available: false
    },
    {
      id: 5,
      name: 'Tacos',
      price: '$12.99',
      description: 'Soft shell, spiced meat, fresh salsa',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400',
      category: 'Main',
      available: true
    },
    {
      id: 6,
      name: 'Ribeye Steak',
      price: '$28.99',
      description: 'Prime cut, garlic butter, herbs',
      image: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=400',
      category: 'Main',
      available: true
    }
  ];

  desserts: MenuItem[] = [
    {
      id: 7,
      name: 'Chocolate Cake',
      price: '$8.99',
      description: 'Rich chocolate, berry compote',
      image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400',
      category: 'Dessert',
      available: true
    },
    {
      id: 8,
      name: 'Tiramisu',
      price: '$7.99',
      description: 'Coffee-soaked, mascarpone cream',
      image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400',
      category: 'Dessert',
      available: true
    },
    {
      id: 9,
      name: 'Gelato Trio',
      price: '$6.99',
      description: 'Vanilla, chocolate, strawberry',
      image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400',
      category: 'Dessert',
      available: true
    },
    {
      id: 10,
      name: 'Cheesecake',
      price: '$9.99',
      description: 'New York style, berry topping',
      image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=400',
      category: 'Dessert',
      available: true
    },
    {
      id: 11,
      name: 'Panna Cotta',
      price: '$7.99',
      description: 'Vanilla custard, fruit coulis',
      image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400',
      category: 'Dessert',
      available: true
    },
    {
      id: 12,
      name: 'Crème Brûlée',
      price: '$8.99',
      description: 'Caramelized sugar, vanilla bean',
      image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400',
      category: 'Dessert',
      available: true
    }
  ];

  beverages: MenuItem[] = [
    {
      id: 13,
      name: 'Espresso',
      price: '$3.99',
      description: 'Rich Italian blend, perfect crema',
      image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400',
      category: 'Beverage',
      available: true
    },
    {
      id: 14,
      name: 'Signature Cocktail',
      price: '$12.99',
      description: 'House special, premium spirits',
      image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400',
      category: 'Beverage',
      available: true
    },
    {
      id: 15,
      name: 'House Wine',
      price: '$8.99',
      description: 'Red or white, excellent vintage',
      image: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=400',
      category: 'Beverage',
      available: true
    },
    {
      id: 16,
      name: 'Fresh Smoothie',
      price: '$6.99',
      description: 'Mixed berries, yogurt, honey',
      image: 'https://images.unsplash.com/photo-1544145945-b6f8b7e1a1a2?w=400',
      category: 'Beverage',
      available: true
    },
    {
      id: 17,
      name: 'Herbal Tea',
      price: '$4.99',
      description: 'Chamomile, mint, or green tea',
      image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400',
      category: 'Beverage',
      available: true
    },
    {
      id: 18,
      name: 'Fresh Lemonade',
      price: '$4.99',
      description: 'Fresh squeezed, mint garnish',
      image: 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400',
      category: 'Beverage',
      available: true
    }
  ];

  heroImages = [
    {
      src: 'assets/images/screen.jpg',
      alt: 'Mountain Landscape - Majestic peaks at sunrise'
    },
    {
      src: 'assets/images/banner2.avif', 
      alt: 'Ocean View - Serene waters and golden sunset'
    },
    {
      src: 'assets/images/banner3.jpg',
      alt: 'Forest Path - Mystical woodland trail'
    }
  ];
   videos: Video[] = [
    {
      id: 1,
      title: 'Creative Project Showcase',
      description: 'A behind-the-scenes look at our latest creative project and design process.',
      url: 'assets/images/video1.mp4',
      thumbnail: 'assets/images/salade2.png',
      isPlaying: false
    },
    {
      id: 2,
      title: 'Client Success Story',
      description: 'How we helped transform our client\'s vision into reality.',
      url: 'assets/videos/video1.mp4',
      thumbnail: 'assets/images/Burger.png',
      isPlaying: false
    }
  ];
   photos: Photo[] = [
    {
      id: 1,
      title: 'Modern Architecture',
      description: 'Clean lines and minimalist design approach in our latest architectural project.',
      category: 'Architecture',
      url: 'assets/images/Burger.png'
    },
    {
      id: 2,
      title: 'Brand Identity Design',
      description: 'Complete brand identity package including logo, colors, and typography.',
      category: 'Branding',
      url: 'assets/images/curry.png'
    },
    {
      id: 3,
      title: 'Interior Concept',
      description: 'Luxurious interior design concept with modern furnishing.',
      category: 'Interior',
      url: 'assets/images/wrap.png'
    } 
  ];
 // Current image properties
  currentImageIndex = 0;
  currentHeroImage = this.heroImages[0].src;
  heroImageAlt = this.heroImages[0].alt;

  // Animation control
  private imageInterval: any;
  private readonly IMAGE_DURATION = 4000; // 4 seconds per image
  
  // Translation state
  isTransitioning = false;
  translateX = 0;
 
  descriptionTitle: string = 'Bringing Vision to Life';
  descriptionText: string = 'We specialize in creating compelling visual experiences that tell your story. From concept to execution, our team combines creativity with technical expertise to deliver exceptional results. Every project is an opportunity to push boundaries and explore new possibilities in design and digital media.';
  


  // Lightbox properties
  lightboxActive: boolean = false;
  currentPhoto: Photo | null = null;
  currentPhotoIndex: number = 0;

  ngOnInit(): void {
    this.initializeCarousels();
  
     this.startImageTransition();
       this.initSmoothScrolling();
        this.resetAllVideos();
   
  }

  ngOnDestroy(): void {
   
    this.stopImageTransition();
  }

  // Scroll event handler
  @HostListener('window:scroll', ['$event'])
  onWindowScroll(): void {
    this.showScrollTop = window.pageYOffset > 300;
     this.handleHeaderScroll();
    this.updateActiveMenuItem();
  }

  @HostListener('touchstart', ['$event'])
  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0].screenX;
  }

private initializeCarousels(): void {
  setTimeout(() => {
    this.carouselStates.forEach((state, index) => {
      const itemCount = this.getItemsForRow(index).length;
      const baseAngleStep = 360 / itemCount;
      const compressionFactor = 0.7;
      const actualAngleStep = baseAngleStep * compressionFactor;
      
      // Calculate centering offset to better center the compressed arrangement
      const totalSpan = actualAngleStep * (itemCount - 1);
      const centeringOffset = -totalSpan / 2;
      
      const carouselElement = this.getCarouselElement(index);
      if (carouselElement) {
        const items = carouselElement.querySelectorAll('.carousel-item');
        items.forEach((item: Element, itemIndex: number) => {
          // Apply centering offset to your original calculation
          const angle = centeringOffset + (itemIndex * actualAngleStep);
          const radius = 500;
          
          (item as HTMLElement).style.transform = 
            `translate(-50%, -50%) rotateY(${angle}deg) translateZ(${radius}px)`;
        });
      }
    });
  }, 0);
}
  private getCarouselElement(index: number): HTMLElement | null {
    switch (index) {
      case 0: return this.carousel1?.nativeElement;
      case 1: return this.carousel2?.nativeElement;
      case 2: return this.carousel3?.nativeElement;
      default: return null;
    }
  }

  // FIXED: Main carousel rotation method
rotateCarousel(carouselIndex: number, direction: number): void {
  const state = this.carouselStates[carouselIndex];
  
  if (state.isAnimating) {
    return;
  }

  const itemCount = this.getItemsForRow(carouselIndex).length;
  const nextIndex = state.currentIndex + direction;
  
  // Stop at boundaries - don't rotate beyond first/last item
  if (nextIndex < 0 || nextIndex >= itemCount) {
    return;
  }

  const compressionFactor = 0.7;
  const baseAngleStep = 360 / itemCount;
  const actualAngleStep = baseAngleStep * compressionFactor;

  state.isAnimating = true;
  
  // Simple rotation - no complex wrap-around logic needed
  state.rotation -= direction * actualAngleStep;
  state.currentIndex = nextIndex;
  
  // Apply rotation to the carousel container
  this.applyCarouselRotation(carouselIndex);
  this.updateStatusText(carouselIndex);

  setTimeout(() => {
    state.isAnimating = false;
  }, 600);
}
private applyCarouselRotation(carouselIndex: number): void {
  const state = this.carouselStates[carouselIndex];
  const carouselElement = this.getCarouselElement(carouselIndex);
  
  if (carouselElement) {
    carouselElement.style.transform = `rotateY(${state.rotation}deg)`;
  }
}
  // Update status text
  private updateStatusText(carouselIndex: number): void {
    const items = this.getItemsForRow(carouselIndex);
    const currentItem = items[this.carouselStates[carouselIndex].currentIndex];
    const rowLabel = this.getRowLabel(carouselIndex);
    
    this.statusText = `${rowLabel}: ${currentItem.name} - ${currentItem.price}`;
  }

  // Handle item click
onItemClick(carouselIndex: number, targetIndex: number): void {
  const state = this.carouselStates[carouselIndex];
  
  if (state.isAnimating || state.currentIndex === targetIndex) {
    return;
  }

  const itemCount = this.getItemsForRow(carouselIndex).length;
  const compressionFactor = 0.7;
  const baseAngleStep = 360 / itemCount;
  const actualAngleStep = baseAngleStep * compressionFactor;

  state.isAnimating = true;
  
  // Calculate rotation needed to center the clicked item
  const rotationSteps = state.currentIndex - targetIndex;
  state.rotation += rotationSteps * actualAngleStep;
  state.currentIndex = targetIndex;

  // Apply rotation
  this.applyCarouselRotation(carouselIndex);
  this.updateStatusText(carouselIndex);

  setTimeout(() => {
    state.isAnimating = false;
  }, 600);
}


  // Go to specific slide
  goToSlide(carouselIndex: number, targetIndex: number): void {
    const state = this.carouselStates[carouselIndex];
    
    if (state.isAnimating || targetIndex === state.currentIndex) {
      return;
    }

    const itemCount = this.getItemsForRow(carouselIndex).length;
    const angleStep = 360 / itemCount;
    
    // Calculate the shortest path to the target slide
    const currentIndex = state.currentIndex;
    let difference = targetIndex - currentIndex;
    
    // Handle circular navigation
    if (Math.abs(difference) > itemCount / 2) {
      difference = difference > 0 ? difference - itemCount : difference + itemCount;
    }

    state.isAnimating = true;
    state.currentIndex = targetIndex;
    state.rotation -= difference * angleStep;

    this.updateStatusText(carouselIndex);

    setTimeout(() => {
      state.isAnimating = false;
    }, 600);
  }

  // Get items for specific row
  getItemsForRow(rowIndex: number): MenuItem[] {
    switch (rowIndex) {
      case 0: return this.mainDishes;
      case 1: return this.desserts;
      case 2: return this.beverages;
      default: return [];
    }
  }

  // Get row label
  getRowLabel(rowIndex: number): string {
    switch (rowIndex) {
      case 0: return 'Main Dishes';
      case 1: return 'Desserts';
      case 2: return 'Beverages';
      default: return '';
    }
  }

  // Show item details
  private showItemDetails(item: MenuItem): void {
    console.log('Showing details for:', item);
    this.statusText = `Selected: ${item.name} - ${item.price}`;
  }

  // FIXED: Touch event handlers for 3D carousel
  onCarouselTouchStart(event: TouchEvent, carouselIndex: number): void {
    const touch = event.touches[0];
    const state = this.carouselStates[carouselIndex];
    const currentTime = Date.now();
    
    state.isDragging = true;
    state.startX = touch.clientX;
    state.lastMoveTime = currentTime;
    state.velocity = 0;
    
    this.touchInfo = {
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: currentTime,
      lastX: touch.clientX,
      lastY: touch.clientY,
      lastTime: currentTime,
      isVerticalScroll: false
    };

    // Stop auto-rotation when user starts touching
   

    event.preventDefault();
  }

  onCarouselTouchMove(event: TouchEvent, carouselIndex: number): void {
    const state = this.carouselStates[carouselIndex];
    
    if (!state.isDragging) return;

    const touch = event.touches[0];
    const currentTime = Date.now();
    const deltaX = touch.clientX - this.touchInfo.startX;
    const deltaY = touch.clientY - this.touchInfo.startY;
    
    // Detect if user is trying to scroll vertically
    if (!this.touchInfo.isVerticalScroll && Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 10) {
      this.touchInfo.isVerticalScroll = true;
      this.cancelDrag(carouselIndex);
      return;
    }

    // Calculate velocity for momentum
    const timeDiff = currentTime - this.touchInfo.lastTime;
    if (timeDiff > 0) {
      const distanceDiff = touch.clientX - this.touchInfo.lastX;
      state.velocity = distanceDiff / timeDiff;
    }

    this.touchInfo.lastX = touch.clientX;
    this.touchInfo.lastY = touch.clientY;
    this.touchInfo.lastTime = currentTime;
    
    event.preventDefault();
  }

  onCarouselTouchEnd(event: TouchEvent, carouselIndex: number): void {
    const state = this.carouselStates[carouselIndex];
    
    if (!state.isDragging) return;

    state.isDragging = false;

    // If it was a vertical scroll, don't process as swipe
    if (this.touchInfo.isVerticalScroll) {
    
      return;
    }

    const deltaX = this.touchInfo.lastX - this.touchInfo.startX;
    const distance = Math.abs(deltaX);
    const velocity = Math.abs(state.velocity);

    // Determine if this was a swipe
    const isSwipe = distance > this.SWIPE_THRESHOLD || velocity > this.VELOCITY_THRESHOLD;

    if (isSwipe) {
      const direction = deltaX > 0 ? -1 : 1; // Swipe right goes to previous, left goes to next
      this.rotateCarousel(carouselIndex, direction);
    }

    // Reset touch info
    this.touchInfo.isVerticalScroll = false;
 
    
    event.preventDefault();
  }

  // Helper method to cancel drag
  private cancelDrag(carouselIndex: number): void {
    const state = this.carouselStates[carouselIndex];
    state.isDragging = false;
  }

  // Restart auto-rotation after user interaction

  // Auto-rotation functionality


  

  // Scroll to top functionality
  scrollToTop(): void {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // Contact form handling
  handleSubmit(event: Event): void {
    event.preventDefault();
    
    if (this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;

    // Simulate form submission
    setTimeout(() => {
      console.log('Form submitted:', this.contactForm);
      alert('Thank you for your message! We\'ll get back to you soon.');
      
      // Reset form
      this.contactForm = {
        name: '',
        email: '',
        subject: '',
        message: ''
      };
      
      this.isSubmitting = false;
    }, 2000);
  }

  // Navigation helpers
  showPrivacyPolicy(event: Event): void {
    event.preventDefault();
    alert('Privacy Policy page would go here');
  }

  showTerms(event: Event): void {
    event.preventDefault();
    alert('Terms page would go here');
  }

  // Utility methods
  isCurrentItem(carouselIndex: number, itemIndex: number): boolean {
    return this.carouselStates[carouselIndex].currentIndex === itemIndex;
  }

  getCurrentItem(carouselIndex: number): MenuItem {
    const items = this.getItemsForRow(carouselIndex);
    const currentIndex = this.carouselStates[carouselIndex].currentIndex;
    return items[currentIndex];
  }

  // Menu filtering and search
  filterItemsByAvailability(available: boolean): MenuItem[] {
    const allItems = [...this.mainDishes, ...this.desserts, ...this.beverages];
    return allItems.filter(item => item.available === available);
  }

  searchItems(query: string): MenuItem[] {
    const allItems = [...this.mainDishes, ...this.desserts, ...this.beverages];
    return allItems.filter(item => 
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
    );
  }

  // Performance monitoring
  getCarouselPerformanceStats(): object {
    return {
      totalItems: this.mainDishes.length + this.desserts.length + this.beverages.length,
      availableItems: this.filterItemsByAvailability(true).length,
      unavailableItems: this.filterItemsByAvailability(false).length,
      carouselStates: this.carouselStates,
     
    };
  }

  // Debug helpers
  logCarouselState(carouselIndex?: number): void {
    if (carouselIndex !== undefined) {
      console.log(`Carousel ${carouselIndex} state:`, this.carouselStates[carouselIndex]);
    } else {
      console.log('All carousel states:', this.carouselStates);
    }
  }

  resetAllCarousels(): void {
    this.carouselStates.forEach(state => {
      state.rotation = 0;
      state.currentIndex = 0;
    });
    console.log('All carousels reset to initial position');
  }
  //hero section image rotation
   
  

  setBannerSpeed(speed: 'slow' | 'normal' | 'fast'): void {
    const slider = document.querySelector('.hero-slider');
    if (slider) {
      slider.classList.remove('slow', 'fast');
      if (speed !== 'normal') {
        slider.classList.add(speed);
      }
    }
  }

  pauseBanner(): void {
    const slider = document.querySelector('.hero-slider') as HTMLElement;
    if (slider) {
      slider.style.animationPlayState = 'paused';
    }
  }

  resumeBanner(): void {
    const slider = document.querySelector('.hero-slider') as HTMLElement;
    if (slider) {
      slider.style.animationPlayState = 'running';
    }
  }

  
  startImageTransition(): void {
    this.imageInterval = setInterval(() => {
      this.nextImage();
    }, this.IMAGE_DURATION);
  }

  /**
   * Stop automatic image transition
   */
  stopImageTransition(): void {
    if (this.imageInterval) {
      clearInterval(this.imageInterval);
      this.imageInterval = null;
    }
  }

  /**
   * Move to next image with slide transition
   */
  nextImage(): void {
    if (this.isTransitioning) return;
    
    this.isTransitioning = true;
    
    // Calculate next index
    const nextIndex = (this.currentImageIndex + 1) % this.heroImages.length;
    
    // Slide out current image to the left
    this.translateX = -100;
    
    setTimeout(() => {
      // Update image properties
      this.currentImageIndex = nextIndex;
      this.currentHeroImage = this.heroImages[this.currentImageIndex].src;
      this.heroImageAlt = this.heroImages[this.currentImageIndex].alt;
      
      // Position new image off-screen to the right
      this.translateX = 100;
      
      // Small delay to ensure image is loaded
      setTimeout(() => {
        // Slide in new image from right to center
        this.translateX = 0;
        
        // Reset transition state after animation completes
        setTimeout(() => {
          this.isTransitioning = false;
        }, 800); // Match CSS transition duration
      }, 50);
    }, 400); // Half of the slide-out animation
  }

  /**
   * Move to previous image with slide transition
   */
  previousImage(): void {
    if (this.isTransitioning) return;
    
    this.isTransitioning = true;
    
    // Calculate previous index
    const prevIndex = this.currentImageIndex === 0 
      ? this.heroImages.length - 1 
      : this.currentImageIndex - 1;
    
    // Slide out current image to the right
    this.translateX = 100;
    
    setTimeout(() => {
      // Update image properties
      this.currentImageIndex = prevIndex;
      this.currentHeroImage = this.heroImages[this.currentImageIndex].src;
      this.heroImageAlt = this.heroImages[this.currentImageIndex].alt;
      
      // Position new image off-screen to the left
      this.translateX = -100;
      
      setTimeout(() => {
        // Slide in new image from left to center
        this.translateX = 0;
        
        setTimeout(() => {
          this.isTransitioning = false;
        }, 800);
      }, 50);
    }, 400);
  }

  /**
   * Go to specific image index
   */
  goToImage(index: number): void {
    if (this.isTransitioning || index === this.currentImageIndex) return;
    
    this.isTransitioning = true;
    
    // Determine slide direction based on target index
    const slideDirection = index > this.currentImageIndex ? -100 : 100;
    const slideInDirection = index > this.currentImageIndex ? 100 : -100;
    
    // Slide out current image
    this.translateX = slideDirection;
    
    setTimeout(() => {
      // Update image properties
      this.currentImageIndex = index;
      this.currentHeroImage = this.heroImages[this.currentImageIndex].src;
      this.heroImageAlt = this.heroImages[this.currentImageIndex].alt;
      
      // Position new image off-screen
      this.translateX = slideInDirection;
      
      setTimeout(() => {
        // Slide in new image
        this.translateX = 0;
        
        setTimeout(() => {
          this.isTransitioning = false;
        }, 800);
      }, 50);
    }, 400);
  }

  // Gestion de l'effet scroll sur le header
 private handleHeaderScroll(): void {
  const header = document.getElementById('header');
  const topSection = document.querySelector('.top-section') as HTMLElement;
  
  if (header) {
    if (window.pageYOffset > 50) {
      header.classList.add('scrolled');
      // Optionnel: masquer la top-section quand on scroll
      if (topSection) {
        topSection.style.display = 'none';
      }
    } else {
      header.classList.remove('scrolled');
      // Optionnel: réafficher la top-section en haut
      if (topSection) {
        topSection.style.display = 'block';
      }
    }
  }
}

  // Met à jour l'élément de menu actif basé sur la position de scroll
  private updateActiveMenuItem(): void {
    const menuItems = document.querySelectorAll('.menu-item');
    const sections = document.querySelectorAll('section[id]');
    
    let current = '';
    
    sections.forEach(section => {
      const element = section as HTMLElement;
      const sectionTop = element.offsetTop;
      const sectionHeight = element.clientHeight;
      
      if (window.pageYOffset >= (sectionTop - 200)) {
        current = element.getAttribute('id') || '';
      }
    });

    menuItems.forEach(item => {
      item.classList.remove('active');
      const href = item.getAttribute('href');
      if (href === `#${current}`) {
        item.classList.add('active');
      }
    });
  }

  // Initialise le smooth scrolling pour les liens d'ancrage
  private initSmoothScrolling(): void {
    setTimeout(() => {
      const anchorLinks = document.querySelectorAll('a[href^="#"]');
      
      anchorLinks.forEach(anchor => {
        anchor.addEventListener('click', (e) => {
          e.preventDefault();
          const href = anchor.getAttribute('href');
          if (href) {
            const target = document.querySelector(href);
            if (target) {
              target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
              });
            }
          }
        });
      });
    }, 100); // Petit délai pour s'assurer que le DOM est prêt
  }

  // Méthode pour naviguer vers une section (utilisable depuis le template)
  scrollToSection(sectionId: string): void {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }

  // Méthode pour gérer les clics sur les liens de menu
  onMenuItemClick(event: Event, sectionId: string): void {
    event.preventDefault();
    this.scrollToSection(sectionId);
  }

  // Méthode pour ouvrir des liens externes
  openExternalLink(url: string): void {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
   togglePlay(videoElement: HTMLVideoElement, index: number): void {
    const video = this.videos[index];
    
    if (video.isPlaying) {
      videoElement.pause();
      video.isPlaying = false;
    } else {
      // Pause all other videos first
      this.pauseAllVideos();
      
      videoElement.play();
      video.isPlaying = true;
    }
  }

  private pauseAllVideos(): void {
    this.videos.forEach((video, index) => {
      video.isPlaying = false;
      // Get video elements and pause them
      const videoElements = document.querySelectorAll('video');
      if (videoElements[index]) {
        videoElements[index].pause();
      }
    });
  }

  private resetAllVideos(): void {
    this.videos.forEach(video => {
      video.isPlaying = false;
    });
  }

  // Lightbox controls
  openLightbox(index: number): void {
    this.currentPhotoIndex = index;
    this.currentPhoto = this.photos[index];
    this.lightboxActive = true;
    
    // Prevent body scroll when lightbox is open
    document.body.style.overflow = 'hidden';
  }

  closeLightbox(): void {
    this.lightboxActive = false;
    this.currentPhoto = null;
    
    // Restore body scroll
    document.body.style.overflow = 'auto';
  }

  nextPhoto(): void {
    if (this.photos.length > 0) {
      this.currentPhotoIndex = (this.currentPhotoIndex + 1) % this.photos.length;
      this.currentPhoto = this.photos[this.currentPhotoIndex];
    }
  }

  previousPhoto(): void {
    if (this.photos.length > 0) {
      this.currentPhotoIndex = this.currentPhotoIndex > 0 
        ? this.currentPhotoIndex - 1 
        : this.photos.length - 1;
      this.currentPhoto = this.photos[this.currentPhotoIndex];
    }
  }

  // CTA Button click handler
  onCTAClick(): void {
    // Add your navigation logic here
    console.log('CTA button clicked - navigate to projects page');
    // Example: this.router.navigate(['/projects']);
  }

  // Keyboard navigation for lightbox
  onKeyDown(event: KeyboardEvent): void {
    if (this.lightboxActive) {
      switch (event.key) {
        case 'Escape':
          this.closeLightbox();
          break;
        case 'ArrowRight':
          this.nextPhoto();
          break;
        case 'ArrowLeft':
          this.previousPhoto();
          break;
      }
    }
  }

  // Utility methods for dynamic content management
  addVideo(video: Video): void {
    this.videos.push({
      ...video,
      id: this.videos.length + 1,
      isPlaying: false
    });
  }

  addPhoto(photo: Photo): void {
    this.photos.push({
      ...photo,
      id: this.photos.length + 1
    });
  }

  updateDescription(title: string, text: string): void {
    this.descriptionTitle = title;
    this.descriptionText = text;
  }

  // Filter photos by category
  getPhotosByCategory(category: string): Photo[] {
    return this.photos.filter(photo => 
      photo.category.toLowerCase() === category.toLowerCase()
    );
  }

  // Get unique categories
  getCategories(): string[] {
    const categories = this.photos.map(photo => photo.category);
    return [...new Set(categories)];
  }

}


