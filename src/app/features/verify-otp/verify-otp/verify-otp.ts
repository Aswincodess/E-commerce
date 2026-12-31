import {
  Component,
  inject,
  OnInit,
  OnDestroy,
  DestroyRef
} from '@angular/core';

import {
  FormControl,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  Router,
  RouterLink
} from '@angular/router';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import { finalize } from 'rxjs';

import { Auth } from '../../../core/services/auth/auth.service';

import {
  ToastService
} from '../../../core/services/toast/toast';


@Component({
  selector: 'app-verify-otp',

  imports: [
    ReactiveFormsModule,
    RouterLink
  ],

  templateUrl: './verify-otp.html',

  styleUrl: './verify-otp.css'
})


export class VerifyOtp implements OnInit, OnDestroy {

  private readonly auth = inject(Auth);

  private readonly router = inject(Router);

  private readonly toastService = inject(ToastService);

  private readonly destroyRef = inject(DestroyRef);


  otp = new FormControl('', {

    nonNullable: true,

    validators: [
      Validators.required,
      Validators.pattern(/^[0-9]{6}$/)
    ]

  });


  email = '';

  otpError = '';

  timeLeft = 60;

  isSubmitting = false;

  isResending = false;

  canResend = false;


  private timer: ReturnType<typeof setInterval>
    | null = null;


  // INITIALIZATION

  ngOnInit(): void {

    // Remove legacy browser-side registration and OTP data

    sessionStorage.removeItem('pendingRegistration');

    sessionStorage.removeItem('emailOtp');

    sessionStorage.removeItem('emailOtpExpiry');


    const pendingEmail =
      sessionStorage.getItem('pendingVerificationEmail');


    if (!pendingEmail) {

      this.router.navigate(['/register']);

      return;

    }


    this.email = pendingEmail;


    this.startTimer();

  }


  // RESEND COOLDOWN TIMER

  startTimer(): void {

    this.stopTimer();


    this.timeLeft = 60;

    this.canResend = false;


    const endTime = Date.now() + 60000;


    this.timer = setInterval(() => {

      this.timeLeft = Math.max(
        0,
        Math.ceil((endTime - Date.now()) / 1000)
      );


      if (this.timeLeft === 0) {

        this.canResend = true;

        this.stopTimer();

      }

    }, 1000);

  }


  // STOP TIMER

  stopTimer(): void {

    if (this.timer !== null) {

      clearInterval(this.timer);

      this.timer = null;

    }

  }


  // VERIFY OTP

  verifyOtp(): void {

    if (
      this.isSubmitting ||
      this.isResending ||
      !this.email
    ) return;


    this.otpError = '';


    if (this.otp.invalid) {

      this.otp.markAsTouched();

      return;

    }


    this.isSubmitting = true;


    this.auth.verifyOtp(
      this.email,
      this.otp.value
    )
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => {
          this.isSubmitting = false;
        })

      )
      .subscribe({

        next: response => {

          this.stopTimer();


          sessionStorage.removeItem(
            'pendingVerificationEmail'
          );


          this.toastService.success(

            response.message ||
            'Email verified successfully.'

          );


          this.router.navigate(
            ['/login'],
            { replaceUrl: true }
          );

        },


        error: error => {

          if (error.status === 429) {

            this.otpError =
              'Too many requests. Please try again later.';

            return;

          }


          this.otpError =

            error.error?.message ||

            error.error?.detail ||

            'Unable to verify OTP. Please try again.';

        }

      });

  }


  // RESEND OTP

  resendOtp(): void {

    if (
      !this.canResend ||
      this.isSubmitting ||
      this.isResending ||
      !this.email
    ) return;


    this.isResending = true;

    this.otpError = '';


    this.auth.resendOtp(this.email)

      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => {
          this.isResending = false;
        })

      )

      .subscribe({

        next: response => {

          this.otp.reset();

          this.startTimer();


          this.toastService.success(

            response.message ||

            'Verification code requested. Check your email.'

          );

        },


        error: error => {

          if (error.status === 429) {

            this.startTimer();

            this.otpError =
              'Too many requests. Please try again later.';

            return;

          }


          this.otpError =

            error.error?.message ||

            error.error?.detail ||

            'Unable to resend OTP. Please try again.';

        }

      });

  }


  // CLEANUP

  ngOnDestroy(): void {

    this.stopTimer();

  }

}