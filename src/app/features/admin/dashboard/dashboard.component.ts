import { DestroyRef } from '@angular/core';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { finalize, Subscription } from 'rxjs';

import {
  DashboardOrder,
  DashboardProduct,
  RevenuePeriod,
  SalesResponse
} from '../../../core/models/dashboard.model';
import {
  ChangeDetectorRef,
  Component,
  inject
} from '@angular/core';

import {
  DecimalPipe,
  DatePipe
} from '@angular/common';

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

  private dashboardService = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);


  // ==============================
  // DATA
  // ==============================





  // ==============================
  // STATE
  // ==============================

  loading = true;

  error = '';


  // ==============================
  // SUMMARY VALUES
  // ==============================

  totalUsers = 0;

  totalProducts = 0;

  totalOrders = 0;

  totalRevenue = 0;


  // ==============================
  // REVENUE PERIOD
  // ==============================

  revenuePeriod: 'day' | 'week' | 'month' = 'day';


  // ==============================
  // REVENUE CHART
  // ==============================

  revenueChartData: ChartConfiguration<'line'>['data'] = {

    labels: [],

    datasets: [
      {
        label: 'Revenue',

        data: [],

        tension: 0.3,

        fill: true
      }
    ]

  };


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

        callbacks: {

          label: (context) => {

            const value =
              Number(context.raw || 0);

            return ` Revenue: ₹${value.toLocaleString('en-IN')}`;

          }

        }

      }

    },

    scales: {

      x: {

        grid: {
          display: false
        }

      },

      y: {

        beginAtZero: true,

        ticks: {

          callback: (value) =>
            `₹${Number(value).toLocaleString('en-IN')}`

        }

      }

    }

  };


  // ==============================
  // ORDER STATUS CHART
  // ==============================

  orderStatusChartData: ChartConfiguration<'bar'>['data'] = {

    labels: [
      'Pending',
      'Confirmed',
      'Delivered',
      'Cancelled'
    ],

    datasets: [
      {
        label: 'Orders',

        data: [0, 0, 0, 0],

        backgroundColor: [
          '#D4552B',
          '#4F6D7A',
          '#3F7D58',
          '#B94A48'
        ],

        borderRadius: 6
      }
    ]

  };


  orderStatusChartOptions: ChartOptions<'bar'> = {

    responsive: true,

    maintainAspectRatio: false,

    plugins: {

      legend: {
        display: false
      }

    },

    scales: {

      y: {

        beginAtZero: true,

        ticks: {
          precision: 0
        }

      }

    }

  };


  // ==============================
  // PRODUCT CATEGORY CHART
  // ==============================

  productCategoryChartData: ChartConfiguration<'doughnut'>['data'] = {

    labels: [],

    datasets: [
      {
        label: 'Products',

        data: [],

        backgroundColor: [
          '#D4552B',
          '#4F6D7A',
          '#3F7D58',
          '#8A6D5A',
          '#7B61A8',
          '#C58B39',
          '#5B7C99',
          '#A65D5D'
        ],

        borderWidth: 2
      }
    ]

  };


  productCategoryChartOptions: ChartOptions<'doughnut'> = {

    responsive: true,

    maintainAspectRatio: false,

    plugins: {

      legend: {
        position: 'bottom'
      }

    }

  };


  // ==============================
  // RECENT ORDERS
  // ==============================


  private readonly destroyRef = inject(DestroyRef);

  private salesSubscription?: Subscription;

  revenueLoading = false;

  revenueError = '';

  lowStockCount = 0;

  recentOrders: (
    DashboardOrder & {
      id: string;
      total: number;
      statusLabel: string;
    }
  )[] = [];

  lowStockProducts: {

    id: string;
    name: string;
    stock: number;
    price: number;

  }[] = [];

  topSellingProducts: {

    product: DashboardProduct;
    quantity: number;

  }[] = [];


  ngOnInit(): void {

    this.loadDashboard();

  }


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

        this.lowStockProducts =
          data.products.lowStockItems.map(item => ({

            id: item.productId,

            name: item.name,

            stock: item.stock,

            price: item.price

          }));

        this.topSellingProducts =
          data.bestSelling;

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


        // ORDER STATUS CHART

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
              '#D4552B',
              '#4F6D7A',
              '#3F7D58',
              '#B94A48',
              '#8A6D5A',
              '#5B7C99',
              '#C58B39'
            ]

          }]

        };


                // INVENTORY OVERVIEW CHART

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



        // REVENUE CHART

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


  getProductImage(
    product: DashboardProduct
  ): string | null {

    return this.dashboardService.resolveImageUrl(
      product.imageUrl
    );

  }

}