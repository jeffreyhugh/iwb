/*eslint no-unused-vars: 0*/

import FabricCanvasTool from './fabrictool'

const fabric = require('fabric').fabric;

class Remove extends FabricCanvasTool {

  configureCanvas(props) {
    let canvas = this._canvas;
    canvas.isDrawingMode = false;
    canvas.selection = false;
    canvas.forEachObject((o) => {
      o.selectable = false;
      o.evented = true;
    });
    if(props.removeIcon) canvas.hoverCursor = `url('${props.removeIcon}'), auto`;
    this.isErasing = false;
    this.eraseRect = null;
  }

  doMouseDown(o) {
    let canvas = this._canvas;
    if(o.target) {
      canvas.remove(o.target);
      return;
    }

    // Start drag eraser
    this.isErasing = true;
    let pointer = canvas.getPointer(o.e);
    this.startX = pointer.x;
    this.startY = pointer.y;
    
    // Create visual indicator for eraser area
    this.eraseRect = new fabric.Rect({
      left: this.startX,
      top: this.startY,
      width: 0,
      height: 0,
      fill: 'rgba(255, 0, 0, 0.1)',
      stroke: 'rgba(255, 0, 0, 0.5)',
      strokeWidth: 1,
      strokeDashArray: [5, 5],
      selectable: false,
      evented: false,
      excludeFromExport: true
    });
    canvas.add(this.eraseRect);
  }

  doMouseMove(o) {
    if (!this.isErasing || !this.eraseRect) return;
    
    let canvas = this._canvas;
    let pointer = canvas.getPointer(o.e);
    
    // Update eraser rectangle
    let left = Math.min(this.startX, pointer.x);
    let top = Math.min(this.startY, pointer.y);
    let width = Math.abs(pointer.x - this.startX);
    let height = Math.abs(pointer.y - this.startY);
    
    this.eraseRect.set({
      left: left,
      top: top,
      width: width,
      height: height
    });
    
    canvas.renderAll();
  }

  doMouseUp(o) {
    if (!this.isErasing || !this.eraseRect) return;
    
    let canvas = this._canvas;
    
    // Get the final eraser rectangle bounds
    let eraseLeft = this.eraseRect.left;
    let eraseTop = this.eraseRect.top;
    let eraseRight = eraseLeft + this.eraseRect.width;
    let eraseBottom = eraseTop + this.eraseRect.height;
    
    // Find and remove objects that intersect with the eraser area
    let objectsToRemove = [];
    canvas.forEachObject((obj) => {
      if (obj === this.eraseRect) return;
      
      // Get object bounds
      let bounds = obj.getBoundingRect();
      let objLeft = bounds.left;
      let objTop = bounds.top;
      let objRight = objLeft + bounds.width;
      let objBottom = objTop + bounds.height;
      
      // Check if objects intersect
      let intersects = !(objRight < eraseLeft || 
                        objLeft > eraseRight || 
                        objBottom < eraseTop || 
                        objTop > eraseBottom);
      
      if (intersects) {
        objectsToRemove.push(obj);
      }
    });
    // Remove intersecting objects
    objectsToRemove.forEach(obj => canvas.remove(obj));
    canvas.remove(this.eraseRect);

    // Reset state
    this.isErasing = false;
    this.eraseRect = null;
    
    canvas.renderAll();
  }
}

export default Remove