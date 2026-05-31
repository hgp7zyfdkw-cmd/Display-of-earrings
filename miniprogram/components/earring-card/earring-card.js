Component({
  properties: {
    earring: {
      type: Object,
      value: {}
    }
  },
  computed: {},
  methods: {
    onTap() {
      this.triggerEvent('tap', { earring: this.data.earring });
    }
  }
});
