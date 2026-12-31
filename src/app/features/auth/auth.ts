import {
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';

import {
  ReactiveFormsModule,
  FormControl,
  FormGroup,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { HttpErrorResponse } from '@angular/common/http';

import { finalize } from 'rxjs';

import { Auth } from '../../core/services/auth/auth.service';

import { ToastService } from '../../core/services/toast/toast';

import { FormInput } from '../../shared/form-input/form-input.component';

import { RegisterRequest } from '../../core/models/auth.model';


@Component({
  selector: 'app-auth',

  imports: [
    ReactiveFormsModule,
    RouterLink,
    FormInput
  ],

  templateUrl: './auth.html',

  styleUrl: './auth.css'
})
export class Auths implements OnInit {

  private readonly auth = inject(Auth);

  private readonly router = inject(Router);

  private readonly route = inject(ActivatedRoute);

  private readonly toastService = inject(ToastService);


  // LOGIN / REGISTER MODE

  isLogin = signal(true);

  loginError = '';

  registrationError = '';

  isSubmitting = false;

  animationStarted = false;


  // =========================
  // LOGIN FORM
  // =========================

  loginForm = new FormGroup({

    email: new FormControl('', [
      Validators.required,
      Validators.email
    ]),

    password: new FormControl('', [
      Validators.required
    ])

  });


  // =========================
  // REGISTER FORM
  // =========================

  registerForm = new FormGroup({

    name: new FormControl('', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(20),
      Validators.pattern(/^[a-zA-Z ]+$/)
    ]),

    email: new FormControl('', [
      Validators.required,
      Validators.email
    ]),

    phone: new FormControl('', [
      Validators.required,
      Validators.pattern(/^[6-9][0-9]{9}$/)
    ]),

    password: new FormControl('', [
      Validators.required,
      Validators.minLength(15),
      Validators.pattern(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/
      )
    ]),

    confirmPassword: new FormControl('', [
      Validators.required
    ])

  });


  // =========================
  // INITIALIZATION
  // =========================

  ngOnInit(): void {

    // Remove legacy registration data
    sessionStorage.removeItem('pendingRegistration');

    this.route.data.subscribe(data => {

      const mode = data['mode'];

      this.isLogin.set(mode === 'login');

    });


    setTimeout(() => {

      this.animationStarted = true;

    }, 150);

  }


  // =========================
  // LOGIN
  // =========================

  submitLogin(): void {

    if (this.isSubmitting) {
      return;
    }

    this.loginError = '';


    if (this.loginForm.invalid) {

      this.loginForm.markAllAsTouched();

      return;

    }


    const email =
      this.loginForm.controls.email.value!
        .trim()
        .toLowerCase();

    const password =
      this.loginForm.controls.password.value!;


    this.isSubmitting = true;


    this.auth.login(email, password).pipe(

      finalize(() => {

        this.isSubmitting = false;

      })

    ).subscribe({

      next: response => {

        this.loginForm.reset();

        this.toastService.success(
          'Login successful'
        );


        if (response.user.role === 'Admin') {

          this.router.navigate(
            ['/admin'],
            { replaceUrl: true }
          );

        } else {

          this.router.navigate(
            ['/home'],
            { replaceUrl: true }
          );

        }

      },


      error: (error: HttpErrorResponse) => {

        const message = error.error?.message;


        // EMAIL NOT VERIFIED

        if (
          error.status === 403 &&
          message ===
          'Please verify your email before logging in.'
        ) {

          sessionStorage.setItem(
            'pendingVerificationEmail',
            email
          );

          this.loginForm.controls.password.reset();

          this.router.navigate(['/verify-otp']);

          return;

        }


        this.loginError = this.getErrorMessage(
          error,
          'Unable to sign in. Please try again.'
        );

      }

    });

  }


  // =========================
  // REGISTER
  // =========================

  submitRegister(): void {

    if (this.isSubmitting) {
      return;
    }

    this.registrationError = '';


    if (this.registerForm.invalid) {

      this.registerForm.markAllAsTouched();

      return;

    }


    const password =
      this.registerForm.controls.password.value!;

    const confirmPassword =
      this.registerForm.controls.confirmPassword.value!;


    // PASSWORD CONFIRMATION

    if (password !== confirmPassword) {

      this.registerForm.controls.confirmPassword.setErrors({
        passwordMismatch: true
      });

      this.registerForm.controls.confirmPassword.markAsTouched();

      return;

    }


    // BCRYPT PASSWORD BYTE LIMIT

    if (new TextEncoder().encode(password).length > 72) {

      this.registrationError =
        'Password must not exceed 72 UTF-8 bytes.';

      return;

    }


    // BACKEND REGISTRATION REQUEST

    const request: RegisterRequest = {

      name:
        this.registerForm.controls.name.value!
          .trim(),

      email:
        this.registerForm.controls.email.value!
          .trim()
          .toLowerCase(),

      phone:
        this.registerForm.controls.phone.value!,

      password,

      confirmPassword

    };


    this.isSubmitting = true;


    this.auth.register(request).pipe(

      finalize(() => {

        this.isSubmitting = false;

      })

    ).subscribe({

      next: response => {

        // Store only email for OTP verification

        sessionStorage.setItem(
          'pendingVerificationEmail',
          request.email
        );


        this.registerForm.reset();


        this.toastService.success(
          response.message
        );


        this.router.navigate(['/verify-otp']);

      },


      error: (error: HttpErrorResponse) => {

        this.registrationError =
          this.getErrorMessage(
            error,
            'Registration failed. Please try again.'
          );

      }

    });

  }


  // =========================
  // COMMON ERROR HANDLING
  // =========================

  private getErrorMessage(
    error: HttpErrorResponse,
    fallback: string
  ): string {

    if (error.status === 0) {

      return 'Unable to connect to the server.';

    }


    if (error.status === 429) {

      return 'Too many requests. Please try again later.';

    }


    if (
      Array.isArray(error.error?.errors) &&
      error.error.errors.length > 0
    ) {

      const validationMessage = error.error.errors
        .map((item: { error?: string }) => item.error)
        .filter(Boolean)
        .join(' ');

      if (validationMessage) {
        return validationMessage;
      }

    }


    if (typeof error.error?.message === 'string') {

      return error.error.message;

    }


    if (error.status === 401) {

      return 'Invalid email or password.';

    }


    return fallback;

  }

}