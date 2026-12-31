import {
  Component,
  inject,
  OnInit,
  OnDestroy,
  signal
} from '@angular/core';

import {
  AsyncPipe
} from '@angular/common';

import {
  Router,
  RouterLink
} from '@angular/router';

import { Store } from '@ngrx/store';

import {
  selectFeaturedProducts
} from '../../store/products/products.selectors';

import {
  addToCart
} from '../../store/carts/cart.actions';

import {
  addToWishlist,
  removeFromWishlist
} from '../../store/wishlists/wishlists.actions';

import {
  selectWishlistProductIds
} from '../../store/wishlists/wishlists.selectors';

import { Auth } from '../../core/services/auth/auth.service';

import { ProductCard } from '../../shared/product-card/product-card';
import { CategoryCard } from '../../shared/category-card/category-card';
import { RevealDirective } from '../../shared/reveal.directive.ts/reveal.directive';


@Component({
  selector: 'app-home',

  standalone: true,

  imports: [
    RouterLink,
    AsyncPipe,
    ProductCard,
    CategoryCard,
    RevealDirective
  ],

  templateUrl: './home.component.html',

  styleUrl: './home.component.css'
})


export class Home implements OnInit, OnDestroy {



  private store = inject(Store);

  private router = inject(Router);

  private auth = inject(Auth);


  //hero slidedown

  heroImages: string[] = [
    // '/images/hero-workspace.jpg',
    '/images/hero-workspace-1.jpg',
    '/images/hero-workspace-2.jpg'
  ];

  heroContent = [
    {
      label: 'WORK SETUP',
      title: 'Built for Focus.',
      description: 'Create a workspace where distractions disappear.'
    },
    {
      label: 'CREATOR SETUP',
      title: 'Make Room for Ideas.',
      description: 'A setup designed to keep your creativity moving.'
    },
    {
      label: 'PERFORMANCE SETUP',
      title: 'Power Your Setup.',
      description: 'Bring the performance you need to your workspace.'
    }
  ];

  currentSlide = signal(0);

  private slideInterval: any;


  // shop by category (floating carousel)

  shopCategories = [
    {
      key: 'chairs',
      name: 'Office Chairs',
      description: 'Ergonomic comfort for every workday.',
      image: '/images/chair.webp'
    },
    {
      key: 'laptops',
      name: 'Laptops',
      description: 'Powerful laptops for work and productivity.',
      image: '/images/laptop.webp'
    },
    {
      key: 'monitors',
      name: 'Monitors',
      description: 'Sharper views. Better productivity.',
      image: '/images/monitor.webp'
    },
    {
      key: 'pcs',
      name: 'PCs',
      description: 'Powerful desktop PCs for demanding work.',
      image: '/images/cpu.webp'
    }
  ];

  catIndex = signal(0);

  private catInterval: any;


  //featured products
  featuredProducts$ =
    this.store.select(selectFeaturedProducts);

  //
  wishlistProductIds$ =
    this.store.select(selectWishlistProductIds);



  ngOnInit(): void {

    this.slideInterval = setInterval(() => {

      this.currentSlide.update(
        (index: number) =>
          (index + 1) % this.heroImages.length
      );

    }, 5000);

    this.catInterval = setInterval(() => {

      this.catIndex.update(
        (index: number) =>
          (index + 1) % this.shopCategories.length
      );

    }, 3400);

  }



  ngOnDestroy(): void {

    clearInterval(this.slideInterval);

    clearInterval(this.catInterval);

  }



  // category carousel: position of each item (center / right / left / hidden)
  catPos(i: number): string {

    const n = this.shopCategories.length;

    const d = (i - this.catIndex() + n) % n;

    return d === 0 ? 'c'
      : d === 1 ? 'r'
        : d === n - 1 ? 'l'
          : 'h';

  }

  // category carousel: tilt the centre item toward the cursor
  catTilt(e: MouseEvent): void {

    const s = e.currentTarget as HTMLElement;

    const r = s.getBoundingClientRect();

    s.style.setProperty(
      '--crx',
      -((e.clientY - r.top) / r.height - 0.5) * 10 + 'deg'
    );

    s.style.setProperty(
      '--cry',
      ((e.clientX - r.left) / r.width - 0.5) * 14 + 'deg'
    );

  }

  catUntilt(e: MouseEvent): void {

    const s = e.currentTarget as HTMLElement;

    s.style.setProperty('--crx', '0deg');

    s.style.setProperty('--cry', '0deg');

  }



  addToCart(product: any): void {

    // User must be logged in
    if (!this.auth.currentUser()) {

      this.router.navigate(['/login']);

      return;
    }


    // Add product to cart
    this.store.dispatch(
      addToCart({ product })
    );

  }

  toggleWishlist(
    productId: string | number,
    wishlistIds: (string | number)[]
  ): void {

    // User must be logged in
    if (!this.auth.currentUser()) {

      this.router.navigate(['/login']);

      return;
    }


    // Remove from wishlist
    if (wishlistIds.includes(productId)) {

      this.store.dispatch(
        removeFromWishlist({
          productId
        })
      );

    }

    // Add to wishlist
    else {

      this.store.dispatch(
        addToWishlist({
          productId
        })
      );

    }

  }


  // Customer reviews
  // Replace these illustrative examples with genuine customer feedback.
  customerReviews = [
    {
      name: 'Alex',
      context: 'Workspace setup',
      rating: 5,
      message:
        'A thoughtfully designed workspace makes everyday work feel more comfortable and organized.'
    },
    {
      name: 'Sarah',
      context: 'Home office',
      rating: 5,
      message:
        'Finding the right essentials helped me create a clean and comfortable home office.'
    },
    {
      name: 'Daniel',
      context: 'Daily productivity',
      rating: 5,
      message:
        'A great workspace starts with the right setup. The small details can make a real difference.'
    }
  ];

  // Scroll the review cards
  scrollReviews(
    track: HTMLElement,
    direction: number
  ): void {
    const card = track.querySelector('article');

    if (!card) {
      return;
    }

    const gap = 20;
    const distance = card.getBoundingClientRect().width + gap;

    track.scrollBy({
      left: direction * distance,
      behavior: 'smooth'
    });
  }

  setSlide(index: number): void {
    this.currentSlide.set(index);
    clearInterval(this.slideInterval);
    this.slideInterval = setInterval(() => {
      this.currentSlide.update(
        (i: number) => (i + 1) % this.heroImages.length
      );
    }, 5000);
  }

  setCategory(index: number): void {
    this.catIndex.set(index);
    clearInterval(this.catInterval);
    this.catInterval = setInterval(() => {
      this.catIndex.update(
        (i: number) => (i + 1) % this.shopCategories.length
      );
    }, 3400);
  }

  prevCategory(): void {
    const n = this.shopCategories.length;
    this.setCategory((this.catIndex() - 1 + n) % n);
  }

  nextCategory(): void {
    const n = this.shopCategories.length;
    this.setCategory((this.catIndex() + 1) % n);
  }

  scrollProducts(
    track: HTMLElement,
    direction: number
  ): void {
    const card = track.querySelector('.product-rail-item') || track.firstElementChild;
    const gap = 24;
    const distance = card ? (card as HTMLElement).getBoundingClientRect().width + gap : 300;

    track.scrollBy({
      left: direction * distance,
      behavior: 'smooth'
    });
  }

  newsletterEmail = signal('');
  newsletterSuccess = signal(false);

  submitNewsletter(e: Event): void {
    e.preventDefault();
    if (this.newsletterEmail().trim()) {
      this.newsletterSuccess.set(true);
    }
  }

}