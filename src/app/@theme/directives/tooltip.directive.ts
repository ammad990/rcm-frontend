import {
  Input,
  Directive,
  ElementRef,
  HostListener,
  Injector,
  ComponentFactoryResolver,
  ApplicationRef, ComponentRef, EmbeddedViewRef,
} from '@angular/core';
import {TooltipComponent} from '../components/tooltip/tooltip.component';

@Directive({
  standalone: false,
  selector: '[ngxTooltip]',
})
export class TooltipDirective {
  @Input('ngxTooltip') tooltip: string;
  @Input('ngxTooltipColor') tooltipColor: 'default' | 'warning' = 'default';
  @Input('ngxTooltipPosition') tooltipPosition: 'top' | 'bottom' | 'left' = 'top';
  @Input() showDelay = 0;
  @Input() hideDelay = 0;

  private componentRef: ComponentRef<any> = null;
  private showTimeout?: number;
  private hideTimeout?: number;

  constructor(private elementRef: ElementRef,
              private appRef: ApplicationRef,
              private componentFactoryResolver: ComponentFactoryResolver,
              private injector: Injector,
  ) {
  }

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.initializeTooltip();
  }

  @HostListener('mouseleave')
  @HostListener('click')
  @HostListener('document:keyup.escape')
  onMouseLeave(): void {
    this.setHideTooltipTimeout();
  }

  private initializeTooltip() {
    if (this.componentRef === null) {
      window.clearInterval(this.hideDelay);
      const componentFactory = this.componentFactoryResolver.resolveComponentFactory(TooltipComponent);
      this.componentRef = componentFactory.create(this.injector);

      this.appRef.attachView(this.componentRef.hostView);
      const [tooltipDOMElement] = (this.componentRef.hostView as EmbeddedViewRef<any>).rootNodes;

      this.setTooltipComponentProperties();

      document.body.appendChild(tooltipDOMElement);
      this.showTimeout = window.setTimeout(this.showTooltip.bind(this), this.showDelay);
    }
  }

  private setTooltipComponentProperties() {
    if (this.componentRef !== null) {
      this.componentRef.instance.tooltip = this.tooltip;
      this.componentRef.instance.tooltipColor = this.tooltipColor;
      this.componentRef.instance.tooltipPosition = this.tooltipPosition;

      const {left, right, bottom, top} = this.elementRef.nativeElement.getBoundingClientRect();

      switch (this.tooltipPosition) {
        case 'bottom':
          this.componentRef.instance.left = (right - left) / 2 + left;
          this.componentRef.instance.top = bottom;
          break;
        case 'top':
          this.componentRef.instance.left = (right - left) / 2 + left;
          this.componentRef.instance.top = top - 10;
          break;
        case 'left':
          this.componentRef.instance.left = left - (right - left) / 2 - 10;
          this.componentRef.instance.top = top + (bottom - top) / 2;
          break;
        default:
          break;
      }

    }
  }

  private showTooltip() {
    if (this.componentRef !== null) {
      this.componentRef.instance.visible = true;
    }
  }

  private setHideTooltipTimeout() {
    this.hideTimeout = window.setTimeout(this.destroy.bind(this), this.hideDelay);
  }

  destroy(): void {
    if (this.componentRef !== null) {
      window.clearInterval(this.showTimeout);
      window.clearInterval(this.hideDelay);
      this.appRef.detachView(this.componentRef.hostView);
      this.componentRef.destroy();
      // @ts-ignore
      this.componentRef = null;
    }
  }
}
