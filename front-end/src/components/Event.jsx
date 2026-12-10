
import React, { useState, useEffect } from "react";
import Slider from "react-slick";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

import "../Style/Event.css";

import axios from "axios";
import { useTranslation } from "react-i18next";
import PresidentSkeleton from "./PresidentSkeleton";

const UpcomingEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

  const { t, i18n } = useTranslation();

  // ===================================
  // FETCH EVENTS
  // ===================================

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/events`
        );

        setEvents(response.data);
      } catch (error) {
        console.error("Error fetching events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // ===================================
  // SLICK SLIDER SETTINGS
  // ===================================

  const getSliderSettings = (count) => ({
    dots: count > 1,
    infinite: count > 1,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: count > 1,
    autoplaySpeed: 3000,
    arrows: count > 1,
    swipe: count > 1,
    draggable: count > 1,

    responsive: [
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
          arrows: false,
        },
      },
    ],
  });

  // ===================================
  // VALIDATE IMAGE
  // ===================================

  const hasValidImage = (img) =>
    img &&
    typeof img === "string" &&
    img.trim() !== "";

  // ===================================
  // FILTER EVENTS
  // ===================================

  const currentEvents = events.filter(
    (e) =>
      e.category === "current" &&
      hasValidImage(e.image)
  );

  const upcomingEvents = events.filter(
    (e) =>
      e.category === "upcoming" &&
      hasValidImage(e.image)
  );

  // ===================================
  // GET DESCRIPTION
  // ===================================

  const getDescription = (ev) =>
    i18n.language === "ta"
      ? ev.description_ta
      : ev.description_en;

  // ===================================
  // OPTIMIZE CLOUDINARY IMAGE
  // ===================================

  const getOptimizedImage = (url, width = 800) => {
    if (!url || !url.includes("cloudinary")) {
      return url;
    }

    return url.replace(
      "/upload/",
      `/upload/f_auto,q_auto,w_${width}/`
    );
  };

  // ===================================
  // SECTION VISIBILITY
  // ===================================

  const showCurrent = !loading && currentEvents.length > 0;
  const showUpcoming = !loading && upcomingEvents.length > 0;

  const isSingleSection = showCurrent !== showUpcoming;

  // ===================================
  // OPEN IMAGE POPUP
  // ===================================

  const openImagePreview = (ev) => {
    setSelectedImage({
      src: ev.image,
      title: getDescription(ev),
    });
  };

  // ===================================
  // CLOSE IMAGE POPUP
  // ===================================

  const closeImagePreview = () => {
    setSelectedImage(null);
  };

  // ===================================
  // REUSABLE EVENT SECTION
  // ===================================

  const renderEventSection = (title, eventList, label) => (
    <div
      className={`${
        isSingleSection
          ? "col-lg-8 col-md-10 col-12"
          : "col-lg-6 col-md-10 col-12"
      } mb-4`}
      key={label}
    >
      <div className="card border-0 shadow-sm rounded-4 h-100 event-bootstrap-card">

        {/* HEADING */}

        <div className="card-body px-3 px-md-4 pt-4 pb-2">

          <h3 className="text-center fw-bold text-dark mb-3">
            {title}
          </h3>

          <div className="mx-auto bg-primary rounded-pill event-heading-line"></div>

        </div>

        {/* EVENT CAROUSEL */}

        <div className="card-body px-3 px-md-4 pt-2 pb-4">

          <Slider {...getSliderSettings(eventList.length)}>

            {eventList.map((ev) => (
              <div key={ev._id}>

                <div className="event-slide-content">

                  {/* EVENT IMAGE */}

                  <img
                    src={getOptimizedImage(ev.image)}
                    alt={getDescription(ev) || "College event"}
                    className="img-fluid w-100 rounded-3 event-bootstrap-image"
                    loading="lazy"
                    onClick={() => openImagePreview(ev)}
                  />

                  {/* EVENT DESCRIPTION */}

                  <div className="bg-primary bg-opacity-10 rounded-3 p-3 mt-3 text-center">

                    <span className="badge bg-primary mb-2">
                      {label}
                    </span>

                    <h5 className="fw-semibold text-dark mb-0">
                      {getDescription(ev)}
                    </h5>

                  </div>

                </div>

              </div>
            ))}

          </Slider>

        </div>

      </div>
    </div>
  );

  // ===================================
  // MAIN RETURN
  // ===================================

  return (
    <section className="container py-5">

      <div
        className={`row justify-content-center ${
          isSingleSection ? "" : "g-4"
        }`}
      >

        {/* CURRENT EVENTS */}

        {showCurrent &&
          renderEventSection(
            t("current_events"),
            currentEvents,
            
          )
        }

        {/* UPCOMING EVENTS */}

        {showUpcoming &&
          renderEventSection(
            t("upcoming_events"),
            upcomingEvents,
            
          )
        }

        {/* LOADING SKELETON */}

        {loading && (
          <>
            <div className="col-lg-6 col-md-10 col-12 mb-4">
              <PresidentSkeleton />
            </div>

            <div className="col-lg-6 col-md-10 col-12 mb-4">
              <PresidentSkeleton />
            </div>
          </>
        )}

      </div>

      {/* ===================================
          FULL IMAGE PREVIEW MODAL
      =================================== */}

      {selectedImage && (
        <div
          className="modal fade show d-block event-image-modal"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          onClick={closeImagePreview}
        >

          <div
            className="modal-dialog modal-dialog-centered modal-xl"
            role="document"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-content border-0 bg-transparent">

              {/* CLOSE BUTTON */}

              <div className="d-flex justify-content-end mb-2">

                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Close"
                  onClick={closeImagePreview}
                ></button>

              </div>

              {/* FULL IMAGE */}

              <div className="modal-body p-0 text-center">

                <img
                  src={getOptimizedImage(selectedImage.src, 1600)}
                  alt={selectedImage.title || "Event preview"}
                  className="img-fluid event-full-preview"
                />

              </div>

              {/* IMAGE CAPTION */}

              {selectedImage.title && (
                <div className="text-center text-white py-3">

                  <h5 className="fw-semibold mb-0">
                    {selectedImage.title}
                  </h5>

                </div>
              )}

            </div>

          </div>

        </div>
      )}

    </section>
  );
};

export default UpcomingEvents;
