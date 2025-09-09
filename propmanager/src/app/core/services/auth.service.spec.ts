import { TestBed } from "@angular/core/testing"
import { Auth } from "@angular/fire/auth"
import { Firestore } from "@angular/fire/firestore"
import { AuthService } from "./auth.service"

describe("AuthService", () => {
  let service: AuthService
  let mockAuth: jasmine.SpyObj<Auth>
  let mockFirestore: jasmine.SpyObj<Firestore>

  beforeEach(() => {
    const authSpy = jasmine.createSpyObj("Auth", ["signInWithEmailAndPassword"])
    const firestoreSpy = jasmine.createSpyObj("Firestore", ["doc"])

    TestBed.configureTestingModule({
      providers: [AuthService, { provide: Auth, useValue: authSpy }, { provide: Firestore, useValue: firestoreSpy }],
    })

    service = TestBed.inject(AuthService)
    mockAuth = TestBed.inject(Auth) as jasmine.SpyObj<Auth>
    mockFirestore = TestBed.inject(Firestore) as jasmine.SpyObj<Firestore>
  })

  it("should be created", () => {
    expect(service).toBeTruthy()
  })

  // TODO: Add more comprehensive tests
  // - Test signUp method
  // - Test signIn method
  // - Test signOut method
  // - Test getUserData method
  // - Test hasRole method
})
