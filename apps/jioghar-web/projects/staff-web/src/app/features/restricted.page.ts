import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({standalone:true,imports:[RouterLink],template:`<section class="jg-panel"><h1>Access restricted</h1><p>Your account does not have permission to use this staff workspace. Contact an administrator for an authorized role.</p><a class="jg-action-secondary" routerLink="/auth/sign-in">Return to sign-in</a></section>`})
export class RestrictedPage {}

