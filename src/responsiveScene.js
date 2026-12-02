export function applyResponsiveCamera(camera, renderer, options = {}) {
  const {
    desktopFov = 45,
    mobileFov = 60,
    desktopDistance = 5,
    mobileDistance = 8.5,
    lookAt = [0, 0, 0],
    maxPixelRatio = 1.5,
  } = options;

  function update() {
    const width = window.innerWidth;
    const height = Math.max(window.innerHeight, 1);
    const isMobile = width < 768;
    const aspect = width / height;

    camera.aspect = aspect;
    camera.fov = isMobile ? mobileFov : desktopFov;

    // সরু পোর্ট্রেট স্ক্রিনে দৃশ্য যেন দুই পাশ থেকে না কাটে, সেজন্য দূরত্ব সামান্য বাড়ানো হয়
    const baseDistance = isMobile ? mobileDistance : desktopDistance;
    const aspectBoost = aspect < 0.75 ? (0.75 / aspect) * 0.85 : 1;
    const distance = baseDistance * aspectBoost;

    // বর্তমান ক্যামেরার দিক (direction) ধরে রেখে দূরত্ব ঠিক করা
    const dir = camera.position.clone().sub(camera.position.clone().set(...lookAt));
    if (dir.lengthSq() === 0) {
      dir.set(0, 0, 1);
    } else {
      dir.normalize();
    }

    camera.position
      .set(...lookAt)
      .addScaledVector(dir, distance);
    camera.lookAt(...lookAt);
    camera.updateProjectionMatrix();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    renderer.setSize(width, height);
  }

  update();
  window.addEventListener('resize', update);

  return () => {
    window.removeEventListener('resize', update);
  };
}