/* Carrousel de la stack technique (jQuery + Slick) */
$(function () {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    $(".tech-slider").slick({
        infinite: true,
        slidesToShow: 4,
        slidesToScroll: 1,

        autoplay: !reduceMotion,
        autoplaySpeed: 2200,
        pauseOnHover: true,
        pauseOnFocus: true,

        arrows: false,
        dots: false,

        speed: 600,
        cssEase: "cubic-bezier(.2, .8, .2, 1)",
        accessibility: true,

        responsive: [
            { breakpoint: 992, settings: { slidesToShow: 3 } },
            { breakpoint: 768, settings: { slidesToShow: 2 } }
        ]
    });
});
