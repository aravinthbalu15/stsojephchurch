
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
  const { t, i18n } = useTranslation();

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

  const hasValidImage = (img) =>
    img && typeof img === "string" && img.trim() !== "";

  const currentEvents = events.filter(
    (e) => e.category === "current" && hasValidImage(e.image)
  );

  const upcomingEvents = events.filter(
    (e) => e.category === "upcoming" && hasValidImage(e.image)
  );

  const getDescription = (ev) =>
    i18n.language === "ta"
      ? ev.description_ta
      : ev.description_en;

  const getOptimizedImage = (url) => {
    if (!url || !url.includes("cloudinary")) return url;
    return url.replace("/upload/", "/upload/f_auto,q_auto,w_800/");
  };

  const showCurrent = !loading && currentEvents.length > 0;
  const showUpcoming = !loading && upcomingEvents.length > 0;

  const isSingleSection = showCurrent !== showUpcoming;

  // Reusable event section
  const renderEventSection = (title, eventList, label) => (
    <div className="col-lg-6 col-md-10 col-12 mb-4">
      <div className="card border-0 shadow-sm rounded-4 h-100 event-bootstrap-card">

        {/* Heading */}
        <div className="card-body px-3 px-md-4 pt-4 pb-2">

          <h3 className="text-center fw-bold text-dark mb-3">
            {title}
          </h3>

          <div className="mx-auto bg-primary rounded-pill event-heading-line"></div>

        </div>

        {/* Carousel */}
        <div className="card-body px-3 px-md-4 pt-2 pb-4">

          <Slider {...getSliderSettings(eventList.length)}>
            {eventList.map((ev) => (
              <div key={ev._id}>
                <div className="event-slide-content">

                  <img
                    src={getOptimizedImage(ev.image)}
                    alt={getDescription(ev) || "College event"}
                    className="img-fluid w-100 rounded-3 event-bootstrap-image"
                    loading="lazy"
                  />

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

  return (
    <section className="container py-5">

      <div className={`row justify-content-center ${
        isSingleSection ? "" : "g-4"
      }`}>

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

        {/* LOADING */}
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

    </section>
  );
};

export default UpcomingEvents;
