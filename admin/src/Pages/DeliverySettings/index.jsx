
import React, { useEffect, useState } from "react";
import { fetchDataFromApi } from "../../utils/api";
import "./style.css";

const defaultSettings = {
  globalFreeDelivery: {
    enabled: false,
  },
  minimumOrderFreeDelivery: {
    enabled: false,
    minimumAmount: 1000,
  },
  specialDay: {
    enabled: false,
    title: "",
    startDate: "",
    endDate: "",
    minimumAmount: 0,
  },
};

// API date format
const formatDateTime = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");
  const hours = String(parsedDate.getHours()).padStart(2, "0");
  const minutes = String(parsedDate.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

// Bangladesh Time
const toBangladeshISO = (dateTime) => {
  if (!dateTime) return null;
  return `${dateTime}:00+06:00`;
};

const DeliverySettings = () => {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const loadSettings = async () => {
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await fetchDataFromApi("/delivery-settings");

      if (response?.success && response?.data) {
        const data = response.data;

        setSettings({
          globalFreeDelivery: {
            enabled: data.globalFreeDelivery?.enabled ?? false,
          },

          minimumOrderFreeDelivery: {
            enabled: data.minimumOrderFreeDelivery?.enabled ?? false,
            minimumAmount:
              data.minimumOrderFreeDelivery?.minimumAmount ?? 1000,
          },

          specialDay: {
            enabled: data.specialDay?.enabled ?? false,
            title: data.specialDay?.title ?? "",
            startDate: formatDateTime(data.specialDay?.startDate),
            endDate: formatDateTime(data.specialDay?.endDate),
            minimumAmount: data.specialDay?.minimumAmount ?? 0,
          },
        });
      } else {
        setMessage({
          type: "error",
          text: response?.message || "Delivery settings লোড করা যায়নি।",
        });
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Delivery settings লোড করা যায়নি।",
      });
    }

    setLoading(false);
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const updateGlobalSetting = (value) => {
    setSettings((previous) => ({
      ...previous,
      globalFreeDelivery: {
        enabled: value,
      },
    }));
  };

  const updateMinimumSetting = (field, value) => {
    setSettings((previous) => ({
      ...previous,
      minimumOrderFreeDelivery: {
        ...previous.minimumOrderFreeDelivery,
        [field]: value,
      },
    }));
  };

  const updateSpecialDay = (field, value) => {
    setSettings((previous) => ({
      ...previous,
      specialDay: {
        ...previous.specialDay,
        [field]: value,
      },
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setMessage({ type: "", text: "" });

    const minimumAmount = Number(
      settings.minimumOrderFreeDelivery.minimumAmount
    );

    const campaignMinimumAmount = Number(
      settings.specialDay.minimumAmount
    );

    if (
      !Number.isFinite(minimumAmount) ||
      !Number.isFinite(campaignMinimumAmount) ||
      minimumAmount < 0 ||
      campaignMinimumAmount < 0
    ) {
      setMessage({
        type: "error",
        text: "টাকার পরিমাণ ০ বা তার বেশি হতে হবে।",
      });
      return;
    }

    if (settings.specialDay.enabled) {
      if (
        !settings.specialDay.title.trim() ||
        !settings.specialDay.startDate ||
        !settings.specialDay.endDate
      ) {
        setMessage({
          type: "error",
          text: "Campaign চালু করতে নাম, শুরুর সময় এবং শেষের সময় দিতে হবে।",
        });
        return;
      }

      if (
        new Date(settings.specialDay.startDate) >=
        new Date(settings.specialDay.endDate)
      ) {
        setMessage({
          type: "error",
          text: "Campaign শেষের সময় শুরুর সময়ের পরে হতে হবে।",
        });
        return;
      }
    }

    const payload = {
      globalFreeDelivery: {
        enabled: settings.globalFreeDelivery.enabled,
      },

      minimumOrderFreeDelivery: {
        enabled: settings.minimumOrderFreeDelivery.enabled,
        minimumAmount,
      },

      specialDay: {
        enabled: settings.specialDay.enabled,
        title: settings.specialDay.title.trim(),
        startDate: toBangladeshISO(settings.specialDay.startDate),
        endDate: toBangladeshISO(settings.specialDay.endDate),
        minimumAmount: campaignMinimumAmount,
      },
    };

    setSaving(true);

    try {
      const response = await fetchDataFromApi(
        "/delivery-settings/update",
        {
          method: "PUT",
          body: payload,
        }
      );

      if (response?.success) {
        setMessage({
          type: "success",
          text: "Delivery settings সফলভাবে Save হয়েছে।",
        });

        await loadSettings();
      } else {
        setMessage({
          type: "error",
          text: response?.message || "Settings Save করা যায়নি।",
        });
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Settings Save করা যায়নি।",
      });
    }

    setSaving(false);
  };

  if (loading) {
    return (
      <div className="delivery-settings-loading">
        <div className="delivery-settings-spinner" />
        <p>Delivery Settings লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="delivery-settings-page">
      <div className="delivery-settings-heading">
        <div>
          <span className="delivery-settings-eyebrow">
            INA BAZAR ADMIN
          </span>
          <h1>Delivery Settings</h1>
          <p>
            Free Delivery rules এবং special campaign নিয়ন্ত্রণ করুন।
          </p>
        </div>

        <div className="delivery-settings-heading-icon">
          <span>🚚</span>
        </div>
      </div>

      {message.text && (
        <div
          className={`delivery-settings-message ${message.type}`}
          role="alert"
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSave}>

        {/* Global Free Delivery */}
        <section className="delivery-settings-card">
          <div className="delivery-settings-card-header">
            <div className="delivery-settings-card-icon">
              🚚
            </div>

            <div className="delivery-settings-card-title">
              <h2>Global Free Delivery</h2>
              <p>
                পুরো ওয়েবসাইটের সব Product এবং সব Order-এ Free Delivery চালু করুন।
              </p>
            </div>

            <label className="delivery-settings-switch">
              <input
                type="checkbox"
                checked={settings.globalFreeDelivery.enabled}
                onChange={(event) =>
                  updateGlobalSetting(event.target.checked)
                }
              />
              <span />
            </label>
          </div>

          <div className="delivery-settings-card-body">
            <strong>
              {settings.globalFreeDelivery.enabled
                ? "Global Free Delivery চালু আছে"
                : "Global Free Delivery বন্ধ আছে"}
            </strong>

            <small>
              ON করলে Product-wise, Minimum Order এবং Special Day নিয়মের
              আগেই সব অর্ডারে Delivery Charge ০ হবে।
              OFF করলে আগের Free Delivery নিয়মগুলো কাজ করবে।
            </small>
          </div>
        </section>

        {/* Minimum Order Free Delivery */}
        <section className="delivery-settings-card">
          <div className="delivery-settings-card-header">
            <div className="delivery-settings-card-icon">৳</div>

            <div className="delivery-settings-card-title">
              <h2>Minimum Order Free Delivery</h2>
              <p>
                নির্দিষ্ট পরিমাণ অর্ডার করলে Delivery Charge ফ্রি হবে।
              </p>
            </div>

            <label className="delivery-settings-switch">
              <input
                type="checkbox"
                checked={settings.minimumOrderFreeDelivery.enabled}
                onChange={(event) =>
                  updateMinimumSetting("enabled", event.target.checked)
                }
              />
              <span />
            </label>
          </div>

          <div className="delivery-settings-card-body">
            <label className="delivery-settings-label">
              Minimum Order Amount
            </label>

            <div className="delivery-settings-input-wrap">
              <span>৳</span>
              <input
                type="number"
                min="0"
                step="1"
                value={settings.minimumOrderFreeDelivery.minimumAmount}
                onChange={(event) =>
                  updateMinimumSetting("minimumAmount", event.target.value)
                }
                placeholder="যেমন: 1000"
              />
            </div>

            <small>
              এই পরিমাণ বা তার বেশি অর্ডার হলে Free Delivery প্রযোজ্য হবে।
            </small>
          </div>
        </section>

        {/* Special Day Campaign */}
        <section className="delivery-settings-card">
          <div className="delivery-settings-card-header">
            <div className="delivery-settings-card-icon campaign">
              ★
            </div>

            <div className="delivery-settings-card-title">
              <h2>Special Day Free Delivery</h2>
              <p>
                ঈদ, New Year বা বিশেষ Campaign-এ Free Delivery চালু করুন।
              </p>
            </div>

            <label className="delivery-settings-switch">
              <input
                type="checkbox"
                checked={settings.specialDay.enabled}
                onChange={(event) =>
                  updateSpecialDay("enabled", event.target.checked)
                }
              />
              <span />
            </label>
          </div>

          <div className="delivery-settings-card-body">
            <div className="delivery-settings-field">
              <label className="delivery-settings-label">
                Campaign Name
              </label>

              <input
                className="delivery-settings-input"
                type="text"
                value={settings.specialDay.title}
                onChange={(event) =>
                  updateSpecialDay("title", event.target.value)
                }
                placeholder="যেমন: Eid Special Free Delivery"
              />
            </div>

            <div className="delivery-settings-two-columns">
              <div className="delivery-settings-field">
                <label className="delivery-settings-label">
                  Campaign Start (Bangladesh Time)
                </label>

                <input
                  className="delivery-settings-input"
                  type="datetime-local"
                  value={settings.specialDay.startDate}
                  onChange={(event) =>
                    updateSpecialDay("startDate", event.target.value)
                  }
                />
              </div>

              <div className="delivery-settings-field">
                <label className="delivery-settings-label">
                  Campaign End (Bangladesh Time)
                </label>

                <input
                  className="delivery-settings-input"
                  type="datetime-local"
                  value={settings.specialDay.endDate}
                  onChange={(event) =>
                    updateSpecialDay("endDate", event.target.value)
                  }
                />
              </div>
            </div>

            <div className="delivery-settings-field">
              <label className="delivery-settings-label">
                Minimum Order Amount
              </label>

              <div className="delivery-settings-input-wrap">
                <span>৳</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={settings.specialDay.minimumAmount}
                  onChange={(event) =>
                    updateSpecialDay("minimumAmount", event.target.value)
                  }
                  placeholder="0"
                />
              </div>

              <small>
                ০ রাখলে Campaign-এর সময় সব অর্ডারে Free Delivery প্রযোজ্য হবে।
              </small>
            </div>
          </div>
        </section>

        <div className="delivery-settings-actions">
          <button
            type="button"
            className="delivery-settings-reset"
            onClick={loadSettings}
            disabled={saving}
          >
            Reload Settings
          </button>

          <button
            type="submit"
            className="delivery-settings-save"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Delivery Settings"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DeliverySettings;
