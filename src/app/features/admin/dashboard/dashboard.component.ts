import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject
} from '@angular/core';

import {
  DecimalPipe,
  DatePipe
} from '@angular/common';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { finalize, Subscription } from 'rxjs';

import {
  DashboardOrder,
  DashboardProduct,
  RevenuePeriod,
  SalesResponse
} from '../../../core/models/dashboard.model';

import { DashboardService } from '../../../core/services/dashboard/dashboard';

import {
  ChartConfiguration,
  ChartOptions
} from 'chart.js';

import { BaseChartDirective } from 'ng2-charts';

import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-dashboard',
  standalone: true,

  imports: [
    DecimalPipe,
    BaseChartDirective,
    DatePipe,
    RouterLink
  ],

  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})

export class DashboardComponent {

  // ==============================
  // DEPENDENCY INJECTION
  // ==============================

  private dashboardService = inject(DashboardService);

  private cdr = inject(ChangeDetectorRef);

  private readonly destroyRef = inject(DestroyRef);

  private salesSubscription?: Subscription;


  // ==============================
  // STATE
  // ==============================

  loading = true;

  error = '';

  revenueLoading = false;

  revenueError = '';


  // ==============================
  // SUMMARY VALUES
  // ==============================

  totalUsers = 0;

  totalProducts = 0;

  totalOrders = 0;

  totalRevenue = 0;

  lowStockCount = 0;


  // ==============================
  // REVENUE PERIOD
  // ==============================

  revenuePeriod: 'day' | 'week' | 'month' = 'day';


  // ==============================
  // REVENUE CHART DATA
  // ==============================

  revenueChartData: ChartConfiguration<'line'>['data'] = {

    labels: [],

    datasets: [
      {
        label: 'Net Revenue',

        data: [],

        borderColor: '#60A5FA',

        backgroundColor: 'rgba(59,130,246,0.15)',

        borderWidth: 2,

        pointRadius: 2,

        pointHoverRadius: 5,

        pointBackgroundColor: '#60A5FA',

        tension: 0.3,

        fill: true
      }
    ]

  };


  // ==============================
  // REVENUE CHART OPTIONS
  // ==============================

  revenueChartOptions: ChartOptions<'line'> = {

    responsive: true,

    maintainAspectRatio: false,

    interaction: {
      intersect: false,
      mode: 'index'
    },

    plugins: {

      legend: {
        display: false
      },

      tooltip: {

        backgroundColor: '#0F172A',

        titleColor: '#F1F5F9',

        bodyColor: '#CBD5E1',

        borderColor: '#334155',

        borderWidth: 1,

        padding: 12,

        cornerRadius: 8,

        callbacks: {

          label: (context) => {

            const value = Number(context.raw || 0);

            return ` Net Revenue: ₹${value.toLocaleString('en-IN')}`;

          }

        }

      }

    },

    scales: {

      x: {

        ticks: {

          color: '#94A3B8',

          maxRotation: 0,

          autoSkip: true,

          maxTicksLimit: 8,

          font: {
            size: 11
          }

        },

        grid: {
          display: false
        },

        border: {
          color: '#263449'
        }

      },

      y: {

        beginAtZero: true,

        ticks: {

          color: '#94A3B8',

          font: {
            size: 11
          },

          callback: (value) =>
            `₹${Number(value).toLocaleString('en-IN')}`

        },

        grid: {
          color: '#263449'
        },

        border: {
          display: false
        }

      }

    }

  };


  // ==============================
  // ORDER STATUS CHART DATA
  // ==============================

  orderStatusChartData: ChartConfiguration<'bar'>['data'] = {

    labels: [
      'Pending',
      'Confirmed',
      'Delivered',
      'Cancelled',
      'Processing',
      'Shipped',
      'Cancellation Pending'
    ],

    datasets: [
      {
        label: 'Orders',

        data: [0, 0, 0, 0, 0, 0, 0],

        backgroundColor: [
          '#3B82F6',
          '#38BDF8',
          '#22C55E',
          '#EF4444',
          '#A78BFA',
          '#5B7C99',
          '#F59E0B'
        ],

        borderRadius: 6,

        borderSkipped: false,

        maxBarThickness: 20
      }
    ]

  };


  // ==============================
  // ORDER STATUS CHART OPTIONS
  // ==============================

  orderStatusChartOptions: ChartOptions<'bar'> = {

    indexAxis: 'y',

    responsive: true,

    maintainAspectRatio: false,

    plugins: {

      legend: {
        display: false
      },

      tooltip: {

        backgroundColor: '#0F172A',

        titleColor: '#F1F5F9',

        bodyColor: '#CBD5E1',

        borderColor: '#334155',

        borderWidth: 1,

        padding: 12,

        cornerRadius: 8,

        callbacks: {

          label: (context) =>
            ` Orders: ${context.raw}`

        }

      }

    },

    scales: {

      x: {

        beginAtZero: true,

        ticks: {

          color: '#94A3B8',

          precision: 0,

          font: {
            size: 11
          }

        },

        grid: {
          color: '#263449'
        },

        border: {
          display: false
        }

      },

      y: {

        ticks: {

          color: '#CBD5E1',

          autoSkip: false,

          font: {
            size: 11
          }

        },

        grid: {
          display: false
        },

        border: {
          display: false
        }

      }

    }

  };


  // ==============================
  // INVENTORY OVERVIEW CHART DATA
  // ==============================

  productCategoryChartData: ChartConfiguration<'doughnut'>['data'] = {

    labels: [],

    datasets: [
      {
        label: 'Products',

        data: [],

        backgroundColor: [
          '#22C55E',
          '#F59E0B',
          '#EF4444'
        ],

        borderColor: '#162033',

        borderWidth: 3,

        hoverOffset: 6
      }
    ]

  };


  // ==============================
  // INVENTORY CHART OPTIONS
  // ==============================

  productCategoryChartOptions: ChartOptions<'doughnut'> = {

    responsive: true,

    maintainAspectRatio: false,

    cutout: '72%',

    layout: {
      padding: 12
    },

    plugins: {

      legend: {

        position: 'bottom',

        labels: {

          color: '#CBD5E1',

          usePointStyle: true,

          pointStyle: 'circle',

          padding: 20,

          font: {
            size: 12
          }

        }

      },

      tooltip: {

        backgroundColor: '#0F172A',

        titleColor: '#F1F5F9',

        bodyColor: '#CBD5E1',

        borderColor: '#334155',

        borderWidth: 1,

        padding: 12,

        cornerRadius: 8,

        callbacks: {

          label: (context) =>
            ` ${context.label}: ${context.raw} products`

        }

      }

    }

  };


  // ==============================
  // RECENT ORDERS
  // ==============================

  recentOrders: (
    DashboardOrder & {
      id: string;
      total: number;
      statusLabel: string;
    }
  )[] = [];


  // ==============================
  // LOW STOCK PRODUCTS
  // ==============================

  lowStockProducts: {

    id: string;

    name: string;

    stock: number;

    price: number;

  }[] = [];


  // ==============================
  // TOP SELLING PRODUCTS
  // ==============================

  topSellingProducts: {

    product: DashboardProduct;

    quantity: number;

  }[] = [];


  // ==============================
  // COMPONENT INITIALIZATION
  // ==============================

  ngOnInit(): void {

    this.loadDashboard();

  }


  // ==============================
  // LOAD DASHBOARD
  // ==============================

  loadDashboard(): void {

    this.loading = true;

    this.error = '';

    this.revenueError = '';

    this.revenuePeriod = 'day';

    this.salesSubscription?.unsubscribe();

    this.dashboardService.getDashboardData().pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => {

        this.loading = false;

        this.cdr.markForCheck();

      })

    ).subscribe({

      next: data => {

        // ==============================
        // SUMMARY STATISTICS
        // ==============================

        this.totalUsers =
          data.customers.totalCustomers;

        this.totalProducts =
          data.products.activeProducts;

        this.totalOrders =
          data.orders.totalOrders;

        this.totalRevenue =
          data.revenue.netRevenue;

        this.lowStockCount =
          data.products.lowStockProducts;


        // ==============================
        // LOW STOCK PRODUCTS
        // ==============================

        this.lowStockProducts =
          data.products.lowStockItems.map(item => ({

            id: item.productId,

            name: item.name,

            stock: item.stock,

            price: item.price

          }));


        // ==============================
        // BEST SELLING PRODUCTS
        // ==============================

        this.topSellingProducts =
          data.bestSelling;


        // ==============================
        // RECENT ORDERS
        // ==============================

        this.recentOrders =
          data.recentOrders.items.map(order => ({

            ...order,

            id: order.orderId,

            total: order.totalAmount,

            statusLabel: order.status.replace(
              /([a-z])([A-Z])/g,
              '$1 $2'
            ),

            status: order.status.toLowerCase()

          }));


        // ==============================
        // ORDER STATUS CHART
        // ==============================

        const stats = data.orders;

        this.orderStatusChartData = {

          labels: [
            'Pending',
            'Confirmed',
            'Delivered',
            'Cancelled',
            'Processing',
            'Shipped',
            'Cancellation Pending'
          ],

          datasets: [{

            ...this.orderStatusChartData.datasets[0],

            data: [
              stats.pendingInventory + stats.pendingPayment,
              stats.confirmed,
              stats.delivered,
              stats.cancelled,
              stats.processing,
              stats.shipped,
              stats.cancellationPending
            ],

            backgroundColor: [
              '#3B82F6',
              '#38BDF8',
              '#22C55E',
              '#EF4444',
              '#A78BFA',
              '#5B7C99',
              '#F59E0B'
            ]

          }]

        };


        // ==============================
        // INVENTORY OVERVIEW CHART
        // ==============================

        this.productCategoryChartData = {

          labels: [
            'Healthy Stock',
            'Low Stock',
            'Out of Stock'
          ],

          datasets: [{

            ...this.productCategoryChartData.datasets[0],

            data: [
              data.products.inStockProducts -
              data.products.lowStockProducts,

              data.products.lowStockProducts,

              data.products.outOfStockProducts
            ]

          }]

        };


        // ==============================
        // REVENUE CHART
        // ==============================

        this.applyRevenueData(
          data.sales,
          'day'
        );

      },

      error: () => {

        this.error =
          'Unable to load dashboard data. Please try again.';

      }

    });

  }


  // ==============================
  // CHANGE REVENUE PERIOD
  // ==============================

  setRevenuePeriod(period: RevenuePeriod): void {

    if (
      this.loading ||
      this.revenueLoading ||
      period === this.revenuePeriod
    ) return;

    this.revenueLoading = true;

    this.revenueError = '';

    this.salesSubscription =
      this.dashboardService.getSales(period).pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.revenueLoading = false;

          this.cdr.markForCheck();

        })

      ).subscribe({

        next: response => {

          this.applyRevenueData(response, period);

          this.revenuePeriod = period;

        },

        error: () => {

          this.revenueError =
            'Unable to load revenue analytics. Please retry.';

        }

      });

  }


  // ==============================
  // PROCESS REVENUE DATA
  // ==============================

  private applyRevenueData(

    response: SalesResponse,

    period: RevenuePeriod

  ): void {

    const totals = new Map<string, number>();

    for (const item of response.items) {

      let key = item.period;

      if (period === 'week') {

        const date = new Date(
          item.period.slice(0, 10) + 'T00:00:00Z'
        );

        const day = date.getUTCDay();

        date.setUTCDate(
          date.getUTCDate() - ((day + 6) % 7)
        );

        key = date.toISOString().slice(0, 10);

      }

      totals.set(

        key,

        (totals.get(key) ?? 0) + item.netRevenue

      );

    }

    const rows = [...totals.entries()].sort(

      (a, b) => a[0].localeCompare(b[0])

    );

    this.revenueChartData = {

      labels: rows.map(([key]) =>

        period === 'week'
          ? `Week of ${key}`
          : key

      ),

      datasets: [{

        ...this.revenueChartData.datasets[0],

        label: 'Net Revenue',

        data: rows.map(([, amount]) => amount)

      }]

    };

  }


  // ==============================
  // PRODUCT IMAGE URL
  // ==============================

  getProductImage(

    product: DashboardProduct

  ): string | null {

    return this.dashboardService.resolveImageUrl(
      product.imageUrl
    );

  }

}