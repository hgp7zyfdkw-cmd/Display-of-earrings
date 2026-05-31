Component({
  properties: {
    item: { type: Object, value: {} }
  },
  methods: {
    onToggleSelect() {
      this.triggerEvent('toggle', { id: this.data.item._id });
    },
    onIncrease() {
      this.triggerEvent('changeQty', { id: this.data.item._id, delta: 1 });
    },
    onDecrease() {
      this.triggerEvent('changeQty', { id: this.data.item._id, delta: -1 });
    }
  }
});
