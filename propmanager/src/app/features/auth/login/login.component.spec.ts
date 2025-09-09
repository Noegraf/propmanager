import { type ComponentFixture, TestBed } from "@angular/core/testing"
import { ReactiveFormsModule } from "@angular/forms"
import { Router } from "@angular/router"
import { NoopAnimationsModule } from "@angular/platform-browser/animations"
import { LoginComponent } from "./login.component"

describe("LoginComponent", () => {
  let component: LoginComponent
  let fixture: ComponentFixture<LoginComponent>
  let mockRouter: jasmine.SpyObj<Router>

  beforeEach(async () => {
    const routerSpy = jasmine.createSpyObj("Router", ["navigate"])

    await TestBed.configureTestingModule({
      imports: [LoginComponent, ReactiveFormsModule, NoopAnimationsModule],
      providers: [{ provide: Router, useValue: routerSpy }],
    }).compileComponents()

    fixture = TestBed.createComponent(LoginComponent)
    component = fixture.componentInstance
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>
  })

  it("should create", () => {
    expect(component).toBeTruthy()
  })

  it("should initialize form with empty values", () => {
    expect(component.loginForm.get("email")?.value).toBe("")
    expect(component.loginForm.get("password")?.value).toBe("")
  })

  it("should validate required fields", () => {
    const emailControl = component.loginForm.get("email")
    const passwordControl = component.loginForm.get("password")

    expect(emailControl?.hasError("required")).toBeTruthy()
    expect(passwordControl?.hasError("required")).toBeTruthy()
  })

  it("should validate email format", () => {
    const emailControl = component.loginForm.get("email")
    emailControl?.setValue("invalid-email")
    expect(emailControl?.hasError("email")).toBeTruthy()
  })

  it("should validate password minimum length", () => {
    const passwordControl = component.loginForm.get("password")
    passwordControl?.setValue("123")
    expect(passwordControl?.hasError("minlength")).toBeTruthy()
  })

  it("should navigate to dashboard on successful login", () => {
    component.loginForm.patchValue({
      email: "test@example.com",
      password: "password123",
    })

    component.onSubmit()

    setTimeout(() => {
      expect(mockRouter.navigate).toHaveBeenCalledWith(["/dashboard"])
    }, 1100)
  })

  it("should navigate to dashboard on demo access", () => {
    component.goToDashboard()
    expect(mockRouter.navigate).toHaveBeenCalledWith(["/dashboard"])
  })
})
